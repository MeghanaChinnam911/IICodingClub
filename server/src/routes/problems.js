import express from 'express';
import Problem from '../models/Problem.js';
import User from '../models/User.js';
import { MODULES } from '../data/problems.js';
import { requireAuth } from '../middleware/auth.js';
import {
  normalizeProgressStatus,
  buildProgressStatusMap,
  computeProgressSummary,
  enrichProblemsForUser,
} from '../utils/progressSummary.js';
import {
  invalidateUserSyncState,
  maybeOpportunisticSync,
  syncUserLeetCodeProgress,
} from '../services/leetcodeService.js';

export { normalizeProgressStatus, buildProgressStatusMap, computeProgressSummary };

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    let synced = false;
    if (req.query.nosync !== '1' && req.user.leetcodeUsername) {
      try {
        const bypassStale = req.query.sync === '1';
        const syncRes = await maybeOpportunisticSync(req.user, { bypassStale });
        synced = Boolean(syncRes);
      } catch (syncErr) {
        console.warn('[VCC API] Opportunistic sync error:', syncErr?.message || syncErr);
      }
    }

    const [problems, freshUser] = await Promise.all([
      Problem.find({}).sort({ module: 1, order: 1 }).lean(),
      synced ? User.findById(req.user._id).select('-passwordHash') : Promise.resolve(null),
    ]);

    const activeUser = freshUser || req.user;
    const enriched = enrichProblemsForUser(
      problems,
      activeUser.progress,
      activeUser.leetcodeSync
    );
    const summary = computeProgressSummary(
      problems,
      activeUser.progress,
      activeUser.leetcodeSync
    );

    res.json({
      problems: enriched,
      summary,
      modules: MODULES,
      leetcodeUsername: activeUser.leetcodeUsername || null,
      leetcodeSync: activeUser.leetcodeSync || {
        status: activeUser.leetcodeUsername ? 'ok' : 'unlinked',
        lastSyncedAt: null,
        lastError: null,
        lastCheckedCount: 0,
        partialHistory: false,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load problems' });
  }
});

router.post('/sync', requireAuth, async (req, res) => {
  try {
    const syncResult = await syncUserLeetCodeProgress(req.user._id, {
      force: true,
      bypassCache: true,
    });

    const [problems, freshUser] = await Promise.all([
      Problem.find({}).sort({ module: 1, order: 1 }).lean(),
      User.findById(req.user._id).select('-passwordHash'),
    ]);

    const activeUser = freshUser || req.user;
    const enriched = enrichProblemsForUser(
      problems,
      activeUser.progress,
      activeUser.leetcodeSync
    );
    const summary = computeProgressSummary(
      problems,
      activeUser.progress,
      activeUser.leetcodeSync
    );

    res.json({
      ok: syncResult.ok,
      rateLimited: Boolean(syncResult.rateLimited),
      syncStatus: syncResult.syncStatus,
      error: syncResult.error || null,
      newlySolved: syncResult.newlySolved || [],
      newlyReviewed: syncResult.newlyReviewed || [],
      leetcodeUsername: activeUser.leetcodeUsername || null,
      leetcodeSync: activeUser.leetcodeSync,
      problems: enriched,
      summary,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to synchronize LeetCode progress' });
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
          'Manual problem status changes are disabled. Connect your LeetCode username to sync automatically.',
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
      const summary = computeProgressSummary(problems, user.progress, user.leetcodeSync);
      return res.json({
        lcNumber,
        userStatus: currentStatus,
        summary,
        unchanged: true,
      });
    }

    user.progress = user.progress.filter((p) => p.lcNumber !== lcNumber);
    user.progress.push({
      lcNumber,
      status: 'review',
      source: 'portal_open',
      updatedAt: new Date(),
    });

    await user.save();
    invalidateUserSyncState(req.user._id, user.leetcodeUsername);

    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const summary = computeProgressSummary(problems, user.progress, user.leetcodeSync);

    console.info('[VCC API] Problem opened -> Need Review:', {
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
      const summary = computeProgressSummary(problems, user.progress, user.leetcodeSync);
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
      source: 'extension',
      updatedAt: new Date(),
    });

    await user.save();
    invalidateUserSyncState(req.user._id, user.leetcodeUsername);

    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    const summary = computeProgressSummary(problems, user.progress, user.leetcodeSync);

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
    res.status(500).json({ error: err.message || 'Failed to update problem status' });
  }
});

export default router;
