import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import dns from 'node:dns';
import Problem from './models/Problem.js';
import User from './models/User.js';
import { PROBLEMS } from './data/problems.js';

const __seedDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__seedDir, '../.env') });

async function ensureFixedCoordinator() {
  const coordEmail = (process.env.COORDINATOR_EMAIL || 'coordinator@vignan.ac.in')
    .trim()
    .toLowerCase();
  const coordPass = process.env.COORDINATOR_PASSWORD || 'Vignan@2026';
  const passwordHash = await bcrypt.hash(coordPass, 10);

  await User.findOneAndUpdate(
    { regNo: 'COORDINATOR' },
    {
      $set: {
        regNo: 'COORDINATOR',
        role: 'coordinator',
      },
      $setOnInsert: {
        name: 'Program Coordinator',
        email: coordEmail,
        passwordHash,
        section: 1,
        batch: 1,
        progress: [],
      },
    },
    { upsert: true, new: true }
  );
}

async function dropLegacyCollections() {
  const db = mongoose.connection.db;
  const existing = await db.listCollections().toArray();
  const names = new Set(existing.map((c) => c.name));
  if (names.has('sessions')) await db.dropCollection('sessions');
  if (names.has('attendances')) await db.dropCollection('attendances');
}

export async function ensureSeeded({ force = false } = {}) {
  await dropLegacyCollections();

  if (force) {
    await Promise.all([Problem.deleteMany({}), User.deleteMany({})]);
  }

  const existingProblems = await Problem.countDocuments();
  let seededProblems = false;

  if (existingProblems === 0 || force) {
    await Problem.bulkWrite(
      PROBLEMS.map((p) => ({
        updateOne: {
          filter: { lcNumber: p.lcNumber },
          update: { $set: p },
          upsert: true,
        },
      }))
    );
    seededProblems = true;
  }

  await ensureFixedCoordinator();

  return { seeded: seededProblems, problems: PROBLEMS.length };
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vignan_dsa';
  if (process.platform === 'win32' && uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
  const force = process.argv.includes('--reset');
  mongoose
    .connect(uri)
    .then(async () => {
      const result = await ensureSeeded({ force });
      console.log('Seed result:', result);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
