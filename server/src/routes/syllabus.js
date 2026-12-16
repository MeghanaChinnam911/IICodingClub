import express from 'express';
import Problem from '../models/Problem.js';
import { SYLLABUS_MODULES } from '../data/syllabus.js';
import { BEGINNER_SYLLABUS_MODULES } from '../data/beginnerSyllabus.js';
import { requireAuth } from '../middleware/auth.js';
import { enrichProblemsForUser } from '../utils/progressSummary.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const problems = await Problem.find({}).sort({ curriculum: 1, module: 1, order: 1 }).lean();
    const enriched = enrichProblemsForUser(
      problems,
      req.user.progress,
      req.user.leetcodeSync
    );

    const byModule = new Map();
    const byBeginnerTopic = new Map();
    for (const p of enriched) {
      if (p.curriculum === 'beginner') {
        if (!byBeginnerTopic.has(p.module)) byBeginnerTopic.set(p.module, []);
        byBeginnerTopic.get(p.module).push(p);
      } else {
        if (!byModule.has(p.module)) byModule.set(p.module, []);
        byModule.get(p.module).push(p);
      }
    }

    const beginnerModules = BEGINNER_SYLLABUS_MODULES.map((mod) => ({
      ...mod,
      curriculum: 'beginner',
      problems: byBeginnerTopic.get(mod.module) || [],
    }));

    const advancedOffset = BEGINNER_SYLLABUS_MODULES.length;
    const advancedModules = SYLLABUS_MODULES.map((mod) => {
      const displayNum = mod.module + advancedOffset;
      return {
        ...mod,
        curriculum: 'advanced',
        sourceModule: mod.module,
        module: displayNum,
        code: `MOD-${displayNum}`,
        problems: byModule.get(mod.module) || [],
      };
    });

    res.json({
      syllabus: [...beginnerModules, ...advancedModules],
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch syllabus' });
  }
});

export default router;
