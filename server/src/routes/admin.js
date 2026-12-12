import express from 'express';
import User from '../models/User.js';
import Problem from '../models/Problem.js';
import { ALL_SECTIONS, BATCH_CONFIG, getBatchForSection } from '../config/batchConfig.js';
import { MODULES } from '../data/problems.js';
import { requireAuth, requireCoordinator } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireCoordinator);

router.get('/overview', async (_req, res) => {
  try {
    const [students, problems] = await Promise.all([
      User.find({ role: 'student' }).select('-passwordHash').lean(),
      Problem.find({}).lean(),
    ]);

    const totalProblems = problems.length;
    const problemModuleMap = new Map(problems.map((p) => [p.lcNumber, p.module]));

    const modTotals = new Map();
    for (const p of problems) {
      modTotals.set(p.module, (modTotals.get(p.module) || 0) + 1);
    }
    const modSolvedCounts = new Map();

    const sectionStats = new Map();
    for (const sec of ALL_SECTIONS) {
      const batch = getBatchForSection(sec);
      sectionStats.set(sec, {
        section: sec,
        batch,
        registeredCount: 0,
        totalSolved: 0,
        totalReview: 0,
      });
    }

    const batchStats = {
      1: { ...BATCH_CONFIG[1], registeredCount: 0, totalSolved: 0 },
      2: { ...BATCH_CONFIG[2], registeredCount: 0, totalSolved: 0 },
      3: { ...BATCH_CONFIG[3], registeredCount: 0, totalSolved: 0 },
    };

    let grandSolved = 0;

    for (const st of students) {
      let solved = 0;
      let review = 0;
      for (const p of st.progress || []) {
        if (p.status === 'solved') {
          solved += 1;
          const modId = problemModuleMap.get(p.lcNumber);
          if (modId) modSolvedCounts.set(modId, (modSolvedCounts.get(modId) || 0) + 1);
        } else if (p.status === 'review') {
          review += 1;
        }
      }
      grandSolved += solved;

      const secEntry = sectionStats.get(st.section);
      if (secEntry) {
        secEntry.registeredCount += 1;
        secEntry.totalSolved += solved;
        secEntry.totalReview += review;
      }
      if (batchStats[st.batch]) {
        batchStats[st.batch].registeredCount += 1;
        batchStats[st.batch].totalSolved += solved;
      }
    }

    const batches = Object.values(batchStats).map((b) => ({
      batch: b.batch,
      name: b.name,
      sections: b.sections,
      targetCapacity: b.totalTargetStudents,
      registeredCount: b.registeredCount,
      completionRate:
        b.registeredCount && totalProblems
          ? Number(((b.totalSolved / (b.registeredCount * totalProblems)) * 100).toFixed(1))
          : 0,
    }));

    const sections = Array.from(sectionStats.values()).map((s) => ({
      ...s,
      completionRate:
        s.registeredCount && totalProblems
          ? Number(((s.totalSolved / (s.registeredCount * totalProblems)) * 100).toFixed(1))
          : 0,
    }));

    const moduleCompletion = MODULES.map((m) => {
      const countInMod = modTotals.get(m.id) || 0;
      const denom = students.length * countInMod;
      const solved = modSolvedCounts.get(m.id) || 0;
      return {
        module: m.id,
        name: m.name,
        shortName: m.shortName,
        problemCount: countInMod,
        avgCompletionRate: denom ? Number(((solved / denom) * 100).toFixed(1)) : 0,
      };
    });

    const studentDirectory = students
      .map((s) => ({
        id: s._id,
        regNo: s.regNo,
        name: s.name,
        email: s.email,
        section: s.section,
        batch: s.batch,
        solved: (s.progress || []).filter((p) => p.status === 'solved').length,
        review: (s.progress || []).filter((p) => p.status === 'review').length,
      }))
      .sort((a, b) => b.solved - a.solved || a.regNo.localeCompare(b.regNo));

    res.json({
      totals: {
        programCapacity: 325,
        registeredStudents: students.length,
        totalProblems,
        overallCompletionRate:
          students.length && totalProblems
            ? Number(((grandSolved / (students.length * totalProblems)) * 100).toFixed(1))
            : 0,
      },
      batches,
      sections,
      moduleCompletion,
      studentDirectory,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load coordinator overview' });
  }
});

export default router;
