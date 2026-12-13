export const STATUS_CONFIG = {
  not_started: {
    key: 'not_started',
    value: '',
    apiValue: null,
    label: 'Not Started',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  review: {
    key: 'review',
    value: 'review',
    apiValue: 'review',
    label: 'Need Review',
    badgeClass:
      'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
  },
  solved: {
    key: 'solved',
    value: 'solved',
    apiValue: 'solved',
    label: 'Solved',
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  sync_unavailable: {
    key: 'sync_unavailable',
    value: 'sync_unavailable',
    apiValue: 'sync_unavailable',
    label: 'Sync Unavailable',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  },
};

export function normalizeClientStatus(status) {
  if (!status) return null;
  const s = String(status).trim().toLowerCase();
  if (s === 'solved') return 'solved';
  if (
    s === 'review' ||
    s === 'need_review' ||
    s === 'need review' ||
    s === 'needs_review' ||
    s === 'needs review'
  ) {
    return 'review';
  }
  if (s === 'sync_unavailable' || s === 'sync unavailable') {
    return 'sync_unavailable';
  }
  return null;
}

export function getStatusMeta(userStatus) {
  const norm = normalizeClientStatus(userStatus);
  if (norm === 'solved') return STATUS_CONFIG.solved;
  if (norm === 'review') return STATUS_CONFIG.review;
  if (norm === 'sync_unavailable') return STATUS_CONFIG.sync_unavailable;
  return STATUS_CONFIG.not_started;
}

export function computeClientModuleStats(problems) {
  const total = problems.length;
  let solved = 0;
  let review = 0;
  for (const p of problems) {
    const st = normalizeClientStatus(p.userStatus);
    if (st === 'solved') solved += 1;
    else if (st === 'review') review += 1;
  }
  const notStarted = Math.max(0, total - solved - review);
  const percentage = total ? Math.round((solved / total) * 100) : 0;
  return { total, solved, review, notStarted, percentage };
}
