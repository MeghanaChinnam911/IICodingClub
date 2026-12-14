import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dns from 'node:dns';

import authRoutes from './routes/auth.js';
import problemRoutes from './routes/problems.js';
import syllabusRoutes from './routes/syllabus.js';
import leaderboardRoutes from './routes/leaderboard.js';
import adminRoutes from './routes/admin.js';
import eventRoutes from './routes/events.js';
import User from './models/User.js';
import { ensureSeeded } from './seed.js';
import { startLeetCodeScheduler } from './services/leetcodeScheduler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vignan_dsa';

if (process.platform === 'win32' && MONGO_URI.startsWith('mongodb+srv://')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const explicitOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const defaultAllowed = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5000',
  'https://iicodingclub.onrender.com',
  'https://www.vignancodingclub.in',
  'https://vignancodingclub.in',
  ...explicitOrigins,
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const clean = origin.replace(/\/+$/, '');
      if (
        defaultAllowed.has(clean) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(clean) ||
        /^chrome-extension:\/\/[a-p]{32}$/i.test(clean)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'Vignan Coding Club DSA API',
    dbState: mongoose.connection.readyState,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/syllabus', syllabusRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/events', eventRoutes);

const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

async function ensureSafeUserIndexes() {
  try {
    // Clean up any legacy null values before enforcing sparse unique index on leetcodeUsernameLower
    await User.updateMany(
      { $or: [{ leetcodeUsername: null }, { leetcodeUsername: '' }] },
      { $unset: { leetcodeUsernameLower: '' } }
    );
    const linkedUsers = await User.find({
      leetcodeUsername: { $type: 'string', $ne: '' },
      $or: [{ leetcodeUsernameLower: { $exists: false } }, { leetcodeUsernameLower: null }],
    })
      .select('_id leetcodeUsername')
      .lean();

    for (const u of linkedUsers) {
      const lower = String(u.leetcodeUsername).trim().toLowerCase();
      if (lower) {
        await User.updateOne({ _id: u._id }, { $set: { leetcodeUsernameLower: lower } }).catch(
          () => {}
        );
      }
    }

    await User.syncIndexes();
  } catch (err) {
    console.warn('[VCC DB] User index sync notice:', err.message);
  }
}

async function start() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected to MongoDB Atlas/Database');
    await ensureSafeUserIndexes();
    const seedRes = await ensureSeeded();
    if (seedRes.seeded) {
      console.log(`Seeded ${seedRes.problems} problems.`);
    }
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      startLeetCodeScheduler();
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
