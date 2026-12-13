import express from 'express';
import Problem from '../models/Problem.js';
import User from '../models/User.js';
import { MODULES } from '../data/problems.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

export function normalizeProgressStatus(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const val = String(raw).trim().toLowerCase();
  if (val === 'solved') return 'solved';
  if (val === 'review' || val === 'needs_review' || val === 'needs review' || val === 'needs-review') {
    return 'review';
  }
  if (val === 'not_started' || val === 'not started' || val === 'not-started' || val === 'todo') {
    return null;
  }
  return undefined;
}

export function buildProgressStatusMap(progressList) {
  const statusMap = new Map();
  for (const item of progressList || []) {
    const normalized = normalizeProgressStatus(item.status);
    if (!normalized) continue;
    const prev = statusMap.get(item.lcNumber);
    // Never let a duplicate lower-priority entry overwrite 'solved'
    if (prev === 'solved' && normalized !== 'solved') continue;
    statusMap.set(item.lcNumber, normalized);
  }
  return statusMap;
}

export function computeProgressSummary(problems, progressList) {
  const statusMap = buildProgressStatusMap(progressList);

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
    notStarted: 0,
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
    modEntry.notStarted = Math.max(0, modEntry.total - modEntry.solved - modEntry.review);
    modEntry.percentage = modEntry.total
      ? Math.round((modEntry.solved / modEntry.total) * 100)
      : 0;
  }

  return {
    totalProblems,
    solvedCount,
    reviewCount,
    notStartedCount: Math.max(0, totalProblems - solvedCount - reviewCount),
    overallPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
    modules: moduleBreakdown,
  };
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const statusMap = buildProgressStatusMap(req.user.progress);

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
    const isOpenAction =
      req.body.action === 'open' ||
      (Boolean(req.body.onlyIfNotStarted) && normalizeProgressStatus(req.body.status) === 'review');

    // Manual status overrides (especially setting 'solved' or resetting) are disabled
    if (!isOpenAction) {
      return res.status(403).json({
        error:
          'Manual problem status changes are disabled. Open a problem to mark it Needs Review, or submit an Accepted solution on LeetCode via the verification extension.',
      });
    }

    const problem = await Problem.findOne({ lcNumber }).lean();
    if (!problem) {
      return res.status(404).json({ error: `Problem LC ${lcNumber} not found.` });
    }

    const user = await User.findById(req.user._id);
    const matchingEntries = user.progress.filter((p) => p.lcNumber === lcNumber);
    const currentStatus = matchingEntries.some((p) => normalizeProgressStatus(p.status) === 'solved')
      ? 'solved'
      : matchingEntries.some((p) => normalizeProgressStatus(p.status) === 'review')
      ? 'review'
      : null;

    // Never downgrade an already solved (or already in-review) problem when opened
    if (currentStatus !== null) {
      const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
      const summary = computeProgressSummary(problems, user.progress);
      return res.json({
        lcNumber,
        userStatus: currentStatus,
        summary,
        unchanged: true,
      });
    }

    user.progress = user.progress.filter((p) => p.lcNumber !== lcNumber);
    user.progress.push({ lcNumber, status: 'review', updatedAt: new Date() });

    await user.save();

    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const summary = computeProgressSummary(problems, user.progress);

    console.info('[VCC API] Problem opened -> Needs Review:', {
      userId: req.user._id.toString(),
      role: req.user.role,
      lcNumber,
      reviewCount: summary.reviewCount,
    });

    res.json({
      lcNumber,
      userStatus: 'review',
      summary,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update problem status' });
  }
});

router.post('/verify-submission', requireAuth, async (req, res) => {
  try {
    const extHeader = req.headers['x-vcc-extension'];
    if (extHeader !== '1') {
      return res.status(403).json({
        error: 'Verified Accepted submissions must come from the Vignan Coding Club LeetCode extension.',
      });
    }

    const { slug, lcNumber: rawLcNumber, submissionId, verdict, statusCode } = req.body || {};
    const cleanSubId = String(submissionId || '').trim();
    const cleanSlug = String(slug || '').trim().toLowerCase();

    if (!/^\d+$/.test(cleanSubId)) {
      return res.status(400).json({ error: 'A valid numeric LeetCode submissionId is required.' });
    }

    if (verdict !== 'Accepted' || Number(statusCode) !== 10) {
      return res.status(400).json({ error: 'Only verified Accepted LeetCode submissions can mark a problem Solved.' });
    }

    let problem = null;
    if (cleanSlug) {
      problem = await Problem.findOne({ slug: cleanSlug }).lean();
    }
    if (!problem && rawLcNumber && /^\d+$/.test(String(rawLcNumber))) {
      problem = await Problem.findOne({ lcNumber: Number(rawLcNumber) }).lean();
    }
    if (!problem) {
      return res.status(404).json({ error: 'Submitted problem is not part of the 104-problem curriculum.' });
    }

    // Ensure one student's submission ID cannot be replayed to mark another student's progress
    const replayOwner = await User.findOne({
      _id: { $ne: req.user._id },
      'progress.submissionId': cleanSubId,
    })
      .select('_id')
      .lean();

    if (replayOwner) {
      return res.status(409).json({
        error: 'This LeetCode submission ID has already been verified for another account.',
      });
    }

    const user = await User.findById(req.user._id);
    const alreadyExact = user.progress.find(
      (p) =>
        p.lcNumber === problem.lcNumber &&
        normalizeProgressStatus(p.status) === 'solved' &&
        p.submissionId === cleanSubId
    );

    if (alreadyExact) {
      const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
      const summary = computeProgressSummary(problems, user.progress);
      return res.json({
        lcNumber: problem.lcNumber,
        slug: problem.slug,
        userStatus: 'solved',
        submissionId: cleanSubId,
        summary,
        alreadyVerified: true,
      });
    }

    user.progress = user.progress.filter((p) => p.lcNumber !== problem.lcNumber);
    user.progress.push({
      lcNumber: problem.lcNumber,
      status: 'solved',
      submissionId: cleanSubId,
      updatedAt: new Date(),
    });

    await user.save();

    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const summary = computeProgressSummary(problems, user.progress);

    console.info('[VCC API] Verified Accepted submission saved:', {
      userId: req.user._id.toString(),
      role: req.user.role,
      lcNumber: problem.lcNumber,
      slug: problem.slug,
      submissionId: cleanSubId,
      solvedCount: summary.solvedCount,
    });

    res.json({
      lcNumber: problem.lcNumber,
      slug: problem.slug,
      userStatus: 'solved',
      submissionId: cleanSubId,
      summary,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to verify submission' });
  }
});

export default router;

