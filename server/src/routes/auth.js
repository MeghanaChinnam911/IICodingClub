import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { getBatchForSection } from '../config/batchConfig.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import {
  assignLeetCodeUsernameAndSync,
  normalizeLeetCodeUsername,
  syncUserLeetCodeProgress,
  validateLeetCodeUsername,
} from '../services/leetcodeService.js';

const router = express.Router();

const REG_NO_REGEX = /^251FA04[A-Z0-9]{3}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_PROFILE_PIC_LENGTH = 350000;

const DUPLICATE_EMAIL_MSG =
  'This email address is already registered. Please use a different email address.';
const DUPLICATE_LEETCODE_MSG =
  'This LeetCode username is already associated with another member. Please use a different username.';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function validateProfilePictureInput(raw) {
  if (raw === undefined) return { provided: false, value: undefined };
  if (raw === null || String(raw).trim() === '') return { provided: true, value: null };
  const val = String(raw).trim();
  if (DATA_IMAGE_REGEX.test(val)) {
    if (val.length > MAX_PROFILE_PIC_LENGTH) {
      return {
        provided: true,
        error: 'Profile picture file is too large. Please upload a smaller image (under 250 KB).',
      };
    }
    return { provided: true, value: val };
  }
  if (/^https?:\/\/\S+$/i.test(val) && val.length <= 500) {
    return { provided: true, value: val };
  }
  return {
    provided: true,
    error: 'Profile picture must be a valid PNG/JPG/WEBP/GIF upload or http(s) image URL.',
  };
}

function handleDuplicateKeyError(err, res) {
  if (!err || err.code !== 11000) return false;
  const fields = Object.keys(err.keyPattern || err.keyValue || {});
  const msg = String(err.message || '');
  if (fields.includes('email') || msg.includes('email')) {
    res.status(409).json({ error: DUPLICATE_EMAIL_MSG });
    return true;
  }
  if (
    fields.includes('leetcodeUsernameLower') ||
    fields.includes('leetcodeUsername') ||
    msg.includes('leetcodeUsername')
  ) {
    res.status(409).json({ error: DUPLICATE_LEETCODE_MSG });
    return true;
  }
  if (fields.includes('regNo') || msg.includes('regNo')) {
    res.status(409).json({ error: 'An account with this Registration No already exists.' });
    return true;
  }
  res.status(409).json({ error: 'A duplicate record conflict occurred.' });
  return true;
}

function serializeUser(user) {
  const effectiveBatch = user.batch || getBatchForSection(user.section) || 1;
  const base = {
    id: user._id,
    regNo: user.regNo,
    name: user.name,
    email: user.email,
    role: user.role,
    section: user.section,
    batch: effectiveBatch,
    profilePicture: user.profilePicture || null,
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
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null,
  };
  return base;
}

async function checkEmailAvailability(cleanEmail, excludeUserId = null) {
  if (!cleanEmail) return null;
  const query = { email: cleanEmail.toLowerCase() };
  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }
  return User.findOne(query).select('_id').lean();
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

    const existingEmail = await checkEmailAvailability(cleanEmail);
    if (existingEmail) {
      return res.status(409).json({
        error: DUPLICATE_EMAIL_MSG,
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
          error: DUPLICATE_LEETCODE_MSG,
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
      leetcodeUsernameLower: verifiedLeetCodeUsername
        ? verifiedLeetCodeUsername.toLowerCase()
        : undefined,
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
    if (handleDuplicateKeyError(err, res)) return;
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

router.get('/profile', requireAuth, async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

async function handleUpdateProfile(req, res) {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    const { name, email, section, leetcodeUsername, profilePicture, regNo, role, batch } =
      req.body || {};

    if (user.role !== 'coordinator') {
      if (regNo !== undefined && String(regNo).trim().toUpperCase() !== user.regNo) {
        return res.status(403).json({ error: 'Registration number cannot be modified.' });
      }
      if (role !== undefined && role !== user.role) {
        return res.status(403).json({ error: 'Account role cannot be modified.' });
      }
      if (batch !== undefined && Number(batch) !== Number(user.batch)) {
        return res.status(403).json({ error: 'Assigned batch cannot be modified.' });
      }
      if (email !== undefined && String(email).trim().toLowerCase() !== user.email) {
        return res.status(403).json({
          error: 'Registered email address cannot be modified by students.',
        });
      }
    }

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (cleanName.length < 2 || cleanName.length > 80) {
        return res.status(400).json({ error: 'Full Name must be between 2 and 80 characters.' });
      }
      user.name = cleanName;
    }

    if (section !== undefined && user.role !== 'coordinator') {
      const secNum = Number(section);
      const secBatch = getBatchForSection(secNum);
      if (!secBatch) {
        return res.status(400).json({ error: 'Section must be between 1 and 18.' });
      }
      user.section = secNum;
      user.batch = secBatch;
    }

    if (email !== undefined && user.role === 'coordinator') {
      const cleanEmail = String(email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
      if (cleanEmail !== user.email) {
        const existingEmail = await checkEmailAvailability(cleanEmail, req.user._id);
        if (existingEmail) {
          return res.status(409).json({ error: DUPLICATE_EMAIL_MSG });
        }
        user.email = cleanEmail;
      }
    }

    const picCheck = validateProfilePictureInput(profilePicture);
    if (picCheck.provided) {
      if (picCheck.error) {
        return res.status(400).json({ error: picCheck.error });
      }
      user.profilePicture = picCheck.value;
    }

    let pendingLcUpdate = false;
    if (leetcodeUsername !== undefined) {
      const cleanedSubmitted = normalizeLeetCodeUsername(leetcodeUsername);
      const currentLower = user.leetcodeUsername ? user.leetcodeUsername.toLowerCase() : null;
      if ((cleanedSubmitted || null)?.toLowerCase() !== currentLower) {
        pendingLcUpdate = true;
      }
    }

    await user.save();

    let syncResult = null;
    if (pendingLcUpdate) {
      const assignRes = await assignLeetCodeUsernameAndSync({
        targetUserId: user._id,
        newRawUsername: leetcodeUsername,
        actorUser: req.user,
        allowUnlink: true,
        duplicateErrorMessage: DUPLICATE_LEETCODE_MSG,
      });
      if (!assignRes.ok) {
        return res.status(assignRes.status || 400).json({ error: assignRes.error });
      }
      syncResult = assignRes.syncResult;
    }

    const freshUser = (await User.findById(user._id).select('-passwordHash')) || user;
    res.json({
      user: serializeUser(freshUser),
      syncResult,
    });
  } catch (err) {
    if (handleDuplicateKeyError(err, res)) return;
    res.status(500).json({ error: err.message || 'Failed to update profile' });
  }
}

router.patch('/profile', requireAuth, handleUpdateProfile);
router.put('/profile', requireAuth, handleUpdateProfile);

async function handleUpdateLeetCodeUsername(req, res) {
  try {
    if (req.user.role !== 'coordinator') {
      return res.status(403).json({
        error: 'Only authorized coordinators can change a student LeetCode username.',
      });
    }

    const assignRes = await assignLeetCodeUsernameAndSync({
      targetUserId: req.user._id,
      newRawUsername: req.body?.leetcodeUsername,
      actorUser: req.user,
      allowUnlink: true,
      duplicateErrorMessage: DUPLICATE_LEETCODE_MSG,
    });

    if (!assignRes.ok) {
      return res.status(assignRes.status || 400).json({ error: assignRes.error });
    }

    const freshUser = (await User.findById(req.user._id).select('-passwordHash')) || assignRes.user;

    res.json({
      user: serializeUser(freshUser),
      syncResult: assignRes.syncResult,
    });
  } catch (err) {
    if (handleDuplicateKeyError(err, res)) return;
    res.status(500).json({ error: err.message || 'Failed to update LeetCode username' });
  }
}

router.patch('/leetcode', requireAuth, handleUpdateLeetCodeUsername);
router.put('/leetcode', requireAuth, handleUpdateLeetCodeUsername);

export default router;
