import express from 'express';
import Problem from '../models/Problem.js';
import User from '../models/User.js';
import { MODULES } from '../data/problems.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

export function computeProgressSummary(problems, progressList) {
  const statusMap = new Map();
  for (const item of progressList || []) {
    statusMap.set(item.lcNumber, item.status);
  }

  const totalProblems = problems.length;
  let solvedCount = 0;
  let reviewCount = 0;

  const moduleBreakdown = MODULES.map((m) => ({
    module: m.id,
    name: m.name,
    shortName: m.shortName,
    total: 0,
    solved: 0,
    review: 0,
    percentage: 0,
  }));

  const modMap = new Map(moduleBreakdown.map((m) => [m.module, m]));

  for (const prob of problems) {
    const modEntry = modMap.get(prob.module);
    if (modEntry) modEntry.total += 1;

    const st = statusMap.get(prob.lcNumber);
    if (st === 'solved') {
      solvedCount += 1;
      if (modEntry) modEntry.solved += 1;
    } else if (st === 'review') {
      reviewCount += 1;
      if (modEntry) modEntry.review += 1;
    }
  }

  for (const modEntry of moduleBreakdown) {
    modEntry.percentage = modEntry.total
      ? Math.round((modEntry.solved / modEntry.total) * 100)
      : 0;
  }

  return {
    totalProblems,
    solvedCount,
    reviewCount,
    overallPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
    modules: moduleBreakdown,
  };
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const statusMap = new Map(
      (req.user.progress || []).map((p) => [p.lcNumber, p.status])
    );

    const enriched = problems.map((p) => ({
      ...p,
      userStatus: statusMap.get(p.lcNumber) || null,
    }));

    const summary = computeProgressSummary(problems, req.user.progress);
    res.json({
      problems: enriched,
      summary,
      modules: MODULES,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load problems' });
  }
});

router.patch('/:lcNumber/status', requireAuth, async (req, res) => {
  try {
    const lcNumber = Number(req.params.lcNumber);
    const { status } = req.body; // 'solved' | 'review' | null

    if (!['solved', 'review', null, ''].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Use "solved", "review", or null.' });
    }

    const problem = await Problem.findOne({ lcNumber }).lean();
    if (!problem) {
      return res.status(404).json({ error: `Problem LC ${lcNumber} not found.` });
    }

    const user = await User.findById(req.user._id);
    const existingIdx = user.progress.findIndex((p) => p.lcNumber === lcNumber);

    if (!status) {
      if (existingIdx !== -1) {
        user.progress.splice(existingIdx, 1);
      }
    } else if (existingIdx !== -1) {
      user.progress[existingIdx].status = status;
      user.progress[existingIdx].updatedAt = new Date();
    } else {
      user.progress.push({ lcNumber, status, updatedAt: new Date() });
    }

    await user.save();

    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const summary = computeProgressSummary(problems, user.progress);

    res.json({
      lcNumber,
      userStatus: status || null,
      summary,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update problem status' });
  }
});

export default router;

