import express from 'express';
import Problem from '../models/Problem.js';
import { SYLLABUS_MODULES } from '../data/syllabus.js';
import { requireAuth } from '../middleware/auth.js';
import { enrichProblemsForUser } from '../utils/progressSummary.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const enriched = enrichProblemsForUser(
      problems,
      req.user.progress,
      req.user.leetcodeSync
    );

    const byModule = new Map();
    for (const p of enriched) {
      if (!byModule.has(p.module)) byModule.set(p.module, []);
      byModule.get(p.module).push(p);
    }

    const syllabus = SYLLABUS_MODULES.map((mod) => ({
      ...mod,
      problems: byModule.get(mod.module) || [],
    }));

    res.json({ syllabus });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch syllabus' });
  }
});

export default router;

