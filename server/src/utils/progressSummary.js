import { MODULES } from '../data/problems.js';

export function normalizeProgressStatus(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const val = String(raw).trim().toLowerCase();
  if (val === 'solved') return 'solved';
  if (
    val === 'review' ||
    val === 'need_review' ||
    val === 'need review' ||
    val === 'needs_review' ||
    val === 'needs review' ||
    val === 'needs-review'
  ) {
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

export function computeProgressSummary(problems, progressList, leetcodeSync = null) {
  const statusMap = buildProgressStatusMap(progressList);
  const isSyncUnavailable = leetcodeSync?.status === 'unavailable';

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

  const notStartedCount = Math.max(0, totalProblems - solvedCount - reviewCount);

  return {
    totalProblems,
    solvedCount,
    reviewCount,
    notStartedCount,
    syncUnavailableCount: isSyncUnavailable ? notStartedCount : 0,
    overallPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
    modules: moduleBreakdown,
  };
}

export function enrichProblemsForUser(problems, progressList, leetcodeSync = null) {
  const statusMap = buildProgressStatusMap(progressList);
  const isSyncUnavailable = leetcodeSync?.status === 'unavailable';

  return problems.map((p) => {
    const st = statusMap.get(p.lcNumber) || null;
    return {
      ...p,
      userStatus: st || (isSyncUnavailable ? 'sync_unavailable' : null),
    };
  });
}
