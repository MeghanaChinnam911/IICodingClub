import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { getBatchForSection } from '../config/batchConfig.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import {
  normalizeLeetCodeUsername,
  syncUserLeetCodeProgress,
  validateLeetCodeUsername,
} from '../services/leetcodeService.js';

const router = express.Router();

const REG_NO_REGEX = /^251FA04[A-Z0-9]{3}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeUser(user) {
  const base = {
    id: user._id,
    regNo: user.regNo,
    name: user.name,
    email: user.email,
    role: user.role,
    section: user.section,
    leetcodeUsername: user.leetcodeUsername || null,
    leetcodeSync: user.leetcodeSync || {
      status: user.leetcodeUsername ? 'ok' : 'unlinked',
      lastSyncedAt: null,
      lastError: null,
      lastCheckedCount: 0,
      partialHistory: false,
    },
    progressCount: {
      solved: (user.progress || []).filter((p) => p.status === 'solved').length,
      review: (user.progress || []).filter((p) => p.status === 'review').length,
    },
  };
  if (user.role === 'coordinator') {
    base.batch = user.batch;
  }
  return base;
}

async function checkLeetCodeUsernameAvailability(canonicalUsername, excludeUserId = null) {
  if (!canonicalUsername) return null;
  const query = {
    leetcodeUsername: new RegExp(`^${escapeRegex(canonicalUsername)}$`, 'i'),
  };
  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }
  return User.findOne(query).select('_id').lean();
}

router.post('/register', async (req, res) => {
  try {
    const { regNo, name, email, password, section, leetcodeUsername } = req.body;

    if (!regNo || !name || !email || !password || !section) {
      return res.status(400).json({
        error: 'Registration No, Name, Email, Section, and Password are required.',
      });
    }

    const cleanRegNo = String(regNo).trim().toUpperCase();
    if (!REG_NO_REGEX.test(cleanRegNo)) {
      return res.status(400).json({
        error: 'Registration No must follow the format 251FA04XXX (e.g., 251FA04001).',
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        error: 'Please enter a valid email address.',
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters long.',
      });
    }

    const secNum = Number(section);
    const batch = getBatchForSection(secNum);
    if (!batch) {
      return res.status(400).json({ error: 'Section must be between 1 and 18.' });
    }

    const existingReg = await User.findOne({ regNo: cleanRegNo });
    if (existingReg) {
      return res.status(409).json({
        error: `An account with Registration No ${cleanRegNo} already exists.`,
      });
    }

    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(409).json({
        error: 'An account with this email address already exists.',
      });
    }

    let verifiedLeetCodeUsername = null;
    const requestedLc = normalizeLeetCodeUsername(leetcodeUsername);
    if (requestedLc) {
      const validation = await validateLeetCodeUsername(requestedLc);
      if (!validation.valid) {
        const status = validation.reason === 'UNAVAILABLE' ? 503 : 400;
        return res.status(status).json({
          error:
            validation.reason === 'UNAVAILABLE'
              ? 'Unable to verify that LeetCode username right now because LeetCode is unreachable. Leave it blank to register and connect it later.'
              : validation.error,
        });
      }
      verifiedLeetCodeUsername = validation.canonicalUsername;

      const claimed = await checkLeetCodeUsernameAvailability(verifiedLeetCodeUsername);
      if (claimed) {
        return res.status(409).json({
          error: `LeetCode username "${verifiedLeetCodeUsername}" is already connected to another account.`,
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      regNo: cleanRegNo,
      name: String(name).trim(),
      email: cleanEmail,
      passwordHash,
      role: 'student',
      section: secNum,
      batch,
      leetcodeUsername: verifiedLeetCodeUsername,
      leetcodeSync: {
        status: verifiedLeetCodeUsername ? 'ok' : 'unlinked',
        lastSyncedAt: null,
        lastError: null,
        lastCheckedCount: 0,
        partialHistory: false,
      },
    });

    if (verifiedLeetCodeUsername) {
      try {
        await syncUserLeetCodeProgress(user._id, { force: true });
      } catch {
        // Registration succeeds even if initial background sync encounters a transient issue
      }
    }

    const freshUser = (await User.findById(user._id).select('-passwordHash')) || user;
    const token = signToken(freshUser);
    res.status(201).json({ token, user: serializeUser(freshUser) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const rawIdentifier = req.body.identifier || req.body.email || req.body.regNo;
    const { password } = req.body;

    if (!rawIdentifier || !password) {
      return res.status(400).json({ error: 'Registration No (or Email) and password are required.' });
    }

    const trimmed = String(rawIdentifier).trim();
    const query = trimmed.includes('@')
      ? { email: trimmed.toLowerCase() }
      : { regNo: trimmed.toUpperCase() };

    const user = await User.findOne(query);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = signToken(user);
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Login failed' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

async function handleUpdateLeetCodeUsername(req, res) {
  try {
    const rawUsername = req.body?.leetcodeUsername;
    const cleaned = normalizeLeetCodeUsername(rawUsername);

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    if (!cleaned) {
      user.leetcodeUsername = null;
      user.leetcodeSync = {
        status: 'unlinked',
        lastSyncedAt: null,
        lastError: null,
        lastCheckedCount: 0,
        partialHistory: false,
      };
      await user.save();
      return res.json({
        user: serializeUser(user),
        syncResult: { ok: true, syncStatus: 'unlinked' },
      });
    }

    const validation = await validateLeetCodeUsername(cleaned);
    if (!validation.valid) {
      const status = validation.reason === 'UNAVAILABLE' ? 503 : 400;
      return res.status(status).json({ error: validation.error });
    }

    const canonical = validation.canonicalUsername;
    const claimed = await checkLeetCodeUsernameAvailability(canonical, req.user._id);
    if (claimed) {
      return res.status(409).json({
        error: `LeetCode username "${canonical}" is already linked to another account.`,
      });
    }

    user.leetcodeUsername = canonical;
    user.leetcodeSync = {
      status: 'ok',
      lastSyncedAt: null,
      lastError: null,
      lastCheckedCount: 0,
      partialHistory: false,
    };
    await user.save();

    const syncResult = await syncUserLeetCodeProgress(user._id, {
      force: true,
      bypassCache: true,
    });
    const freshUser = (await User.findById(user._id).select('-passwordHash')) || user;

    res.json({
      user: serializeUser(freshUser),
      syncResult,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update LeetCode username' });
  }
}

router.patch('/leetcode', requireAuth, handleUpdateLeetCodeUsername);
router.put('/leetcode', requireAuth, handleUpdateLeetCodeUsername);

export default router;
