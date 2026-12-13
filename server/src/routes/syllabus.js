import express from 'express';
import Problem from '../models/Problem.js';
import { SYLLABUS_MODULES } from '../data/syllabus.js';
import { requireAuth } from '../middleware/auth.js';
import { buildProgressStatusMap } from './problems.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const statusMap = buildProgressStatusMap(req.user.progress);

    const byModule = new Map();
    for (const p of problems) {
      if (!byModule.has(p.module)) byModule.set(p.module, []);
      byModule.get(p.module).push({
        ...p,
        userStatus: statusMap.get(p.lcNumber) || null,
      });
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

