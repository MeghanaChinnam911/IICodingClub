import { MODULES } from '../data/problems.js';
import { BEGINNER_TOPICS } from '../data/beginnerCurriculum.js';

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

export function sortCurriculumProblems(problems) {
  return [...(problems || [])].sort((a, b) => {
    const aIsBeg = a.curriculum === 'beginner' ? 0 : 1;
    const bIsBeg = b.curriculum === 'beginner' ? 0 : 1;
    if (aIsBeg !== bIsBeg) return aIsBeg - bIsBeg;
    if (a.module !== b.module) return a.module - b.module;
    return (a.order || 0) - (b.order || 0);
  });
}

function computeAdvancedSummary(advancedProblems, statusMap, isSyncUnavailable) {
  const totalProblems = advancedProblems.length;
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

  for (const prob of advancedProblems) {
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

function computeBeginnerSummary(beginnerProblems, statusMap, isSyncUnavailable) {
  const totalProblems = beginnerProblems.length;
  let solvedCount = 0;
  let reviewCount = 0;

  const topicBreakdown = BEGINNER_TOPICS.map((t) => ({
    topic: t.id,
    module: t.id,
    name: t.name,
    shortName: t.shortName,
    total: 0,
    solved: 0,
    review: 0,
    notStarted: 0,
    percentage: 0,
    subtopics: (t.subtopics || []).map((st) => ({
      name: st.name,
      order: st.order,
      total: 0,
      solved: 0,
      review: 0,
      notStarted: 0,
      percentage: 0,
    })),
  }));

  const topicMap = new Map(topicBreakdown.map((t) => [t.topic, t]));

  for (const prob of beginnerProblems) {
    const topicEntry = topicMap.get(prob.module);
    const subEntry = topicEntry?.subtopics.find((s) => s.name === prob.subtopic);
    if (topicEntry) topicEntry.total += 1;
    if (subEntry) subEntry.total += 1;

    const st = statusMap.get(prob.lcNumber);
    if (st === 'solved') {
      solvedCount += 1;
      if (topicEntry) topicEntry.solved += 1;
      if (subEntry) subEntry.solved += 1;
    } else if (st === 'review') {
      reviewCount += 1;
      if (topicEntry) topicEntry.review += 1;
      if (subEntry) subEntry.review += 1;
    }
  }

  for (const topicEntry of topicBreakdown) {
    topicEntry.notStarted = Math.max(
      0,
      topicEntry.total - topicEntry.solved - topicEntry.review
    );
    topicEntry.percentage = topicEntry.total
      ? Math.round((topicEntry.solved / topicEntry.total) * 100)
      : 0;
    for (const subEntry of topicEntry.subtopics) {
      subEntry.notStarted = Math.max(0, subEntry.total - subEntry.solved - subEntry.review);
      subEntry.percentage = subEntry.total
        ? Math.round((subEntry.solved / subEntry.total) * 100)
        : 0;
    }
  }

  const notStartedCount = Math.max(0, totalProblems - solvedCount - reviewCount);

  return {
    totalProblems,
    solvedCount,
    reviewCount,
    notStartedCount,
    syncUnavailableCount: isSyncUnavailable ? notStartedCount : 0,
    overallPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
    topics: topicBreakdown,
  };
}

export function computeProgressSummary(problems, progressList, leetcodeSync = null) {
  const statusMap = buildProgressStatusMap(progressList);
  const isSyncUnavailable = leetcodeSync?.status === 'unavailable';

  const beginnerProblems = (problems || []).filter((p) => p.curriculum === 'beginner');
  const advancedProblems = (problems || []).filter((p) => p.curriculum !== 'beginner');

  const beginner = computeBeginnerSummary(beginnerProblems, statusMap, isSyncUnavailable);
  const advanced = computeAdvancedSummary(advancedProblems, statusMap, isSyncUnavailable);

  const totalProblems = beginner.totalProblems + advanced.totalProblems;
  const solvedCount = beginner.solvedCount + advanced.solvedCount;
  const reviewCount = beginner.reviewCount + advanced.reviewCount;
  const notStartedCount = Math.max(0, totalProblems - solvedCount - reviewCount);

  return {
    totalProblems,
    solvedCount,
    reviewCount,
    notStartedCount,
    syncUnavailableCount: isSyncUnavailable ? notStartedCount : 0,
    overallPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
    modules: advanced.modules,
    beginner,
    advanced,
  };
}

export function enrichProblemsForUser(problems, progressList, leetcodeSync = null) {
  const statusMap = buildProgressStatusMap(progressList);
  const isSyncUnavailable = leetcodeSync?.status === 'unavailable';

  return sortCurriculumProblems(problems).map((p) => {
    const st = statusMap.get(p.lcNumber) || null;
    return {
      ...p,
      curriculum: p.curriculum || 'advanced',
      entryKey: p.entryKey || `advanced-${p.lcNumber}`,
      userStatus: st || (isSyncUnavailable ? 'sync_unavailable' : null),
    };
  });
}
