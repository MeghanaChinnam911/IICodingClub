import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import dns from 'node:dns';
import Problem from './models/Problem.js';
import User from './models/User.js';
import { PROBLEMS } from './data/problems.js';
import { BEGINNER_PROBLEMS } from './data/beginnerCurriculum.js';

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

async function migrateProblemSchemaAndIndexes() {
  // Drop legacy single-curriculum unique index on lcNumber so repeated LC IDs across
  // topics and curricula can coexist safely under unique entryKey.
  const indexes = await Problem.collection.indexes().catch(() => []);
  const legacyUniqueLc = indexes.find((idx) => idx.name === 'lcNumber_1' && idx.unique);
  if (legacyUniqueLc) {
    await Problem.collection.dropIndex('lcNumber_1');
  }

  // Backfill any pre-existing Binary Search problem documents before syncing entryKey unique index
  const unmigrated = await Problem.find({
    $or: [
      { entryKey: { $exists: false } },
      { entryKey: null },
      { curriculum: { $exists: false } },
      { curriculum: null },
    ],
  })
    .select('_id lcNumber curriculum entryKey')
    .lean();

  if (unmigrated.length > 0) {
    await Problem.bulkWrite(
      unmigrated.map((doc) => ({
        updateOne: {
          filter: { _id: doc._id },
          update: {
            $set: {
              curriculum: doc.curriculum || 'advanced',
              entryKey: doc.entryKey || `advanced-${doc.lcNumber}`,
            },
          },
        },
      }))
    );
  }

  await Problem.syncIndexes();
}

export async function ensureSeeded({ force = false } = {}) {
  await dropLegacyCollections();

  if (force) {
    await Promise.all([Problem.deleteMany({}), User.deleteMany({})]);
  }

  await migrateProblemSchemaAndIndexes();

  const allCurriculumEntries = [...BEGINNER_PROBLEMS, ...PROBLEMS];
  const validEntryKeys = allCurriculumEntries.map((p) => p.entryKey);

  // Remove any obsolete coding questions not in the current curriculum while preserving User progress
  const deleteRes = await Problem.deleteMany({
    entryKey: { $nin: validEntryKeys },
  });

  const existingDocs = await Problem.find({})
    .select('entryKey order module moduleName subtopic subtopicOrder title difficulty')
    .lean();

  const existingByKey = new Map(existingDocs.map((d) => [d.entryKey, d]));
  const needsSync =
    force ||
    deleteRes.deletedCount > 0 ||
    existingDocs.length !== allCurriculumEntries.length ||
    allCurriculumEntries.some((p) => {
      const cur = existingByKey.get(p.entryKey);
      return (
        !cur ||
        cur.order !== p.order ||
        cur.module !== p.module ||
        cur.moduleName !== p.moduleName ||
        cur.subtopic !== p.subtopic ||
        cur.subtopicOrder !== p.subtopicOrder ||
        cur.title !== p.title ||
        cur.difficulty !== p.difficulty
      );
    });

  let seededProblems = false;
  if (needsSync && allCurriculumEntries.length > 0) {
    await Problem.bulkWrite(
      allCurriculumEntries.map((p) => ({
        updateOne: {
          filter: { entryKey: p.entryKey },
          update: { $set: p },
          upsert: true,
        },
      }))
    );
    seededProblems = true;
  }

  await ensureFixedCoordinator();

  return {
    seeded: seededProblems,
    problems: allCurriculumEntries.length,
    beginnerProblems: BEGINNER_PROBLEMS.length,
    advancedProblems: PROBLEMS.length,
  };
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
