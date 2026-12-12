import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { getBatchForSection } from '../config/batchConfig.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

const REG_NO_REGEX = /^251FA04[A-Z0-9]{3}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function serializeUser(user) {
  const base = {
    id: user._id,
    regNo: user.regNo,
    name: user.name,
    email: user.email,
    role: user.role,
    section: user.section,
    progressCount: {
      solved: user.progress.filter((p) => p.status === 'solved').length,
      review: user.progress.filter((p) => p.status === 'review').length,
    },
  };
  if (user.role === 'coordinator') {
    base.batch = user.batch;
  }
  return base;
}

router.post('/register', async (req, res) => {
  try {
    const { regNo, name, email, password, section } = req.body;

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

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      regNo: cleanRegNo,
      name: String(name).trim(),
      email: cleanEmail,
      passwordHash,
      role: 'student',
      section: secNum,
      batch,
    });

    const token = signToken(user);
    res.status(201).json({ token, user: serializeUser(user) });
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

export default router;
