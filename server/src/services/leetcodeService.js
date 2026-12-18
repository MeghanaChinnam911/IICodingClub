import Problem from '../models/Problem.js';
import User from '../models/User.js';
import {
  buildProgressStatusMap,
  computeProgressSummary,
  normalizeProgressStatus,
} from '../utils/progressSummary.js';

const USERNAME_REGEX = /^[a-zA-Z0-9_-]{1,30}$/;

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function applyLeetCodeDataToProgress(problems, baseProgress, lcData) {
  const problemBySlug = new Map(problems.map((p) => [p.slug.toLowerCase(), p]));
  const existingMap = new Map();

  for (const item of baseProgress || []) {
    const norm = normalizeProgressStatus(item.status);
    if (!norm) continue;
    const prev = existingMap.get(item.lcNumber);
    if (prev && prev.status === 'solved' && norm !== 'solved') continue;
    existingMap.set(item.lcNumber, {
      lcNumber: item.lcNumber,
      status: norm,
      submissionId: item.submissionId || null,
      source: item.source || null,
      updatedAt: item.updatedAt || new Date(),
    });
  }

  const newlySolved = [];
  const newlyReviewed = [];
  let matchedSubmissions = 0;

  // 1. Check Accepted submissions matching predefined curriculum problems
  for (const sub of lcData.recentAcSubmissionList) {
    const slug = String(sub?.titleSlug || '').trim().toLowerCase();
    const prob = problemBySlug.get(slug);
    if (!prob) continue;

    matchedSubmissions += 1;
    const isAccepted =
      !sub.statusDisplay || String(sub.statusDisplay).trim().toLowerCase() === 'accepted';
    if (!isAccepted) continue;

    const prev = existingMap.get(prob.lcNumber);
    const subId = sub.id ? String(sub.id) : null;
    if (!prev || prev.status !== 'solved') {
      newlySolved.push(prob.lcNumber);
    }

    existingMap.set(prob.lcNumber, {
      lcNumber: prob.lcNumber,
      status: 'solved',
      submissionId: prev?.submissionId || subId,
      source: prev?.source === 'extension' ? 'extension' : 'public_sync',
      updatedAt: new Date(),
    });
  }

  // 2. Check non-Accepted recent submissions matching predefined curriculum problems
  for (const sub of lcData.recentSubmissionList) {
    const slug = String(sub?.titleSlug || '').trim().toLowerCase();
    const prob = problemBySlug.get(slug);
    if (!prob) continue;

    matchedSubmissions += 1;
    const display = String(sub?.statusDisplay || '').trim().toLowerCase();
    if (display === 'accepted') {
      const prev = existingMap.get(prob.lcNumber);
      if (!prev || prev.status !== 'solved') {
        newlySolved.push(prob.lcNumber);
      }
      existingMap.set(prob.lcNumber, {
        lcNumber: prob.lcNumber,
        status: 'solved',
        submissionId: prev?.submissionId || (sub.id ? String(sub.id) : null),
        source: prev?.source === 'extension' ? 'extension' : 'public_sync',
        updatedAt: new Date(),
      });
      continue;
    }

    const prev = existingMap.get(prob.lcNumber);
    if (prev?.status === 'solved') continue;

    if (!prev) {
      newlyReviewed.push(prob.lcNumber);
      existingMap.set(prob.lcNumber, {
        lcNumber: prob.lcNumber,
        status: 'review',
        submissionId: sub.id ? String(sub.id) : null,
        source: 'public_sync',
        updatedAt: new Date(),
      });
    }
  }

  const nextProgress = Array.from(existingMap.values()).sort((a, b) => a.lcNumber - b.lcNumber);
  const partialHistory =
    lcData.recentAcSubmissionList.length >= 20 || lcData.recentSubmissionList.length >= 20;

  return {
    progress: nextProgress,
    newlySolved,
    newlyReviewed,
    matchedSubmissions,
    partialHistory,
  };
}

const PUBLIC_PROFILE_QUERY = `
  query getPublicProfile($username: String!, $limit: Int!) {
    matchedUser(username: $username) {
      username
    }
    recentAcSubmissionList(username: $username, limit: $limit) {
      id
      title
      titleSlug
      timestamp
      statusDisplay
      lang
    }
    recentSubmissionList(username: $username, limit: $limit) {
      id
      title
      titleSlug
      timestamp
      statusDisplay
      lang
    }
  }
`;

// In-memory TTL cache & per-user rate limit map (safe for single-instance deployment)
const profileCache = new Map();
const lastUserSyncRequestAt = new Map();

let customFetcher = null;

export function setLeetCodeFetcherForTests(fn) {
  customFetcher = fn || null;
}

export function clearLeetCodeCachesForTests() {
  profileCache.clear();
  lastUserSyncRequestAt.clear();
}

function getConfig() {
  return {
    graphqlUrl: process.env.LEETCODE_GRAPHQL_URL || 'https://leetcode.com/graphql',
    timeoutMs: Number(process.env.LEETCODE_TIMEOUT_MS || 8000),
    cacheTtlMs: Number(process.env.LEETCODE_CACHE_TTL_MS || 2000),
    cooldownMs: Number(process.env.LEETCODE_SYNC_COOLDOWN_MS || 2000),
    autoRefreshStaleMs: Number(process.env.LEETCODE_AUTO_REFRESH_STALE_MS || 2500),
  };
}

export function invalidateUserSyncState(userId, username) {
  if (userId) {
    lastUserSyncRequestAt.delete(String(userId));
  }
  const clean = normalizeLeetCodeUsername(username);
  if (clean) {
    const prefix = `${clean.toLowerCase()}:`;
    for (const key of profileCache.keys()) {
      if (key.startsWith(prefix)) profileCache.delete(key);
    }
  }
}

export function normalizeLeetCodeUsername(raw) {
  if (raw === null || raw === undefined) return null;
  const cleaned = String(raw).trim().replace(/^@+/, '');
  return cleaned || null;
}

export function isValidLeetCodeUsernameFormat(username) {
  return typeof username === 'string' && USERNAME_REGEX.test(username);
}

export async function fetchPublicLeetCodeData(
  rawUsername,
  { limit = 20, bypassCache = false } = {}
) {
  const username = normalizeLeetCodeUsername(rawUsername);
  if (!username || !isValidLeetCodeUsernameFormat(username)) {
    return {
      ok: false,
      reason: 'INVALID_FORMAT',
      error: 'LeetCode username must be 1–30 characters (letters, numbers, _ or -).',
    };
  }

  const cfg = getConfig();
  const cacheKey = `${username.toLowerCase()}:${limit}`;
  const cached = profileCache.get(cacheKey);
  if (!bypassCache && cached && Date.now() - cached.fetchedAt < cfg.cacheTtlMs) {
    return { ...cached.payload, fromCache: true };
  }

  const url = new URL(cfg.graphqlUrl);
  url.searchParams.set('query', PUBLIC_PROFILE_QUERY);
  url.searchParams.set('variables', JSON.stringify({ username, limit }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);

  try {
    const doFetch = customFetcher || fetch;
    const res = await doFetch(url.toString(), {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        Referer: 'https://leetcode.com/',
      },
    });

    if (res.status === 429) {
      return {
        ok: false,
        reason: 'UNAVAILABLE',
        error: 'LeetCode rate limit reached. Please try again in a minute.',
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        reason: 'UNAVAILABLE',
        error: `LeetCode returned HTTP ${res.status}.`,
      };
    }

    const contentType = res.headers?.get?.('content-type') || 'application/json';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        reason: 'UNAVAILABLE',
        error: 'LeetCode returned an unexpected non-JSON response.',
      };
    }

    const json = await res.json().catch(() => null);
    if (!json || typeof json !== 'object' || !json.data) {
      return {
        ok: false,
        reason: 'UNAVAILABLE',
        error: 'Unexpected response format from LeetCode.',
      };
    }

    const notFoundErr = Array.isArray(json.errors)
      ? json.errors.some((e) => String(e?.message || '').toLowerCase().includes('does not exist'))
      : false;

    if (!json.data.matchedUser || notFoundErr) {
      return {
        ok: false,
        reason: 'NOT_FOUND',
        error: `LeetCode username "${username}" was not found.`,
      };
    }

    const payload = {
      ok: true,
      username: json.data.matchedUser.username || username,
      recentAcSubmissionList: Array.isArray(json.data.recentAcSubmissionList)
        ? json.data.recentAcSubmissionList
        : [],
      recentSubmissionList: Array.isArray(json.data.recentSubmissionList)
        ? json.data.recentSubmissionList
        : [],
    };

    profileCache.set(cacheKey, { fetchedAt: Date.now(), payload });
    return payload;
  } catch (err) {
    const isAbort = err?.name === 'AbortError';
    return {
      ok: false,
      reason: 'UNAVAILABLE',
      error: isAbort
        ? 'LeetCode request timed out. Please try again shortly.'
        : err?.message || 'Unable to reach LeetCode right now.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function validateLeetCodeUsername(rawUsername) {
  const username = normalizeLeetCodeUsername(rawUsername);
  if (!username) {
    return { valid: true, canonicalUsername: null };
  }
  if (!isValidLeetCodeUsernameFormat(username)) {
    return {
      valid: false,
      reason: 'INVALID_FORMAT',
      error: 'LeetCode username must be 1–30 characters (letters, numbers, _ or -).',
    };
  }

  const res = await fetchPublicLeetCodeData(username, { limit: 1 });
  if (!res.ok) {
    return {
      valid: false,
      reason: res.reason,
      error: res.error,
    };
  }

  return {
    valid: true,
    canonicalUsername: res.username || username,
  };
}

export async function syncUserLeetCodeProgress(
  userId,
  { force = false, bypassCache = false, problems: providedProblems = null, user: providedUser = null } = {}
) {
  const cfg = getConfig();
  const [user, problems] = await Promise.all([
    providedUser
      ? Promise.resolve(providedUser)
      : User.findById(userId).select('_id role leetcodeUsername leetcodeSync progress').lean(),
    providedProblems ? Promise.resolve(providedProblems) : Problem.find({}).lean(),
  ]);

  if (!user) {
    throw new Error('Authenticated user not found.');
  }

  if (!user.leetcodeUsername) {
    const unlinkedSync = {
      status: 'unlinked',
      lastSyncedAt: null,
      lastError: null,
      lastCheckedCount: 0,
      partialHistory: false,
    };
    if (user.leetcodeSync?.status !== 'unlinked') {
      await User.updateOne({ _id: user._id }, { $set: { leetcodeSync: unlinkedSync } });
      lastUserSyncRequestAt.set(String(user._id), Date.now());
    }
    return {
      ok: false,
      syncStatus: 'unlinked',
      error: 'No LeetCode username connected.',
      leetcodeSync: unlinkedSync,
      progress: user.progress || [],
      problems,
      summary: computeProgressSummary(problems, user.progress, unlinkedSync),
      newlySolved: [],
      newlyReviewed: [],
    };
  }

  const uid = user._id.toString();
  const now = Date.now();
  const lastReq = lastUserSyncRequestAt.get(uid) || 0;
  const elapsedSinceReq = now - lastReq;

  if (!force && elapsedSinceReq < cfg.autoRefreshStaleMs && user.leetcodeSync?.status === 'ok') {
    return {
      ok: true,
      syncStatus: user.leetcodeSync.status,
      cached: true,
      leetcodeSync: user.leetcodeSync,
      progress: user.progress || [],
      problems,
      summary: computeProgressSummary(problems, user.progress, user.leetcodeSync),
      newlySolved: [],
      newlyReviewed: [],
    };
  }

  if (force && elapsedSinceReq < cfg.cooldownMs) {
    const waitSec = Math.max(1, Math.ceil((cfg.cooldownMs - elapsedSinceReq) / 1000));
    return {
      ok: user.leetcodeSync?.status === 'ok',
      rateLimited: true,
      syncStatus: user.leetcodeSync?.status || 'ok',
      error: `Please wait ${waitSec}s before syncing again.`,
      leetcodeSync: user.leetcodeSync,
      progress: user.progress || [],
      problems,
      summary: computeProgressSummary(problems, user.progress, user.leetcodeSync),
      newlySolved: [],
      newlyReviewed: [],
    };
  }

  lastUserSyncRequestAt.set(uid, now);

  const lcData = await fetchPublicLeetCodeData(user.leetcodeUsername, {
    limit: 20,
    bypassCache: bypassCache || force,
  });

  if (!lcData.ok) {
    // Preserve all existing verified 'solved' and 'review' progress during API outages
    const unavailableSync = {
      status: 'unavailable',
      lastSyncedAt: user.leetcodeSync?.lastSyncedAt || null,
      lastError: lcData.error,
      lastCheckedCount: 0,
      partialHistory: Boolean(user.leetcodeSync?.partialHistory),
    };
    await User.updateOne({ _id: user._id }, { $set: { leetcodeSync: unavailableSync } });
    lastUserSyncRequestAt.set(String(user._id), Date.now());

    console.warn('[VCC Sync] LeetCode sync unavailable:', {
      userId: uid,
      role: user.role,
      leetcodeUsername: user.leetcodeUsername,
      reason: lcData.reason,
      error: lcData.error,
    });

    return {
      ok: false,
      syncStatus: 'unavailable',
      reason: lcData.reason,
      error: lcData.error,
      leetcodeSync: unavailableSync,
      progress: user.progress || [],
      problems,
      summary: computeProgressSummary(problems, user.progress, unavailableSync),
      newlySolved: [],
      newlyReviewed: [],
    };
  }

  const {
    progress: nextProgress,
    newlySolved,
    newlyReviewed,
    matchedSubmissions,
    partialHistory,
  } = applyLeetCodeDataToProgress(problems, user.progress, lcData);

  const okSync = {
    status: 'ok',
    lastSyncedAt: new Date(),
    lastError: null,
    lastCheckedCount: matchedSubmissions,
    partialHistory,
  };

  await User.updateOne(
    { _id: user._id },
    { $set: { progress: nextProgress, leetcodeSync: okSync } }
  );
  lastUserSyncRequestAt.set(String(user._id), Date.now());

  const summary = computeProgressSummary(problems, nextProgress, okSync);
  console.info('[VCC Sync] Public LeetCode sync completed:', {
    userId: uid,
    role: user.role,
    leetcodeUsername: user.leetcodeUsername,
    newlySolved,
    newlyReviewed,
    solvedCount: summary.solvedCount,
    partialHistory,
  });

  return {
    ok: true,
    syncStatus: 'ok',
    leetcodeSync: okSync,
    progress: nextProgress,
    problems,
    summary,
    newlySolved,
    newlyReviewed,
  };
}

export async function assignLeetCodeUsernameAndSync({
  targetUserId,
  newRawUsername,
  actorUser = null,
  allowUnlink = false,
  duplicateErrorMessage = 'This LeetCode username is already associated with another member. Please enter a different username.',
}) {
  const user = await User.findById(targetUserId);
  if (!user) {
    return { ok: false, status: 404, error: 'Member account not found.' };
  }

  const cleaned = normalizeLeetCodeUsername(newRawUsername);
  const previousUsername = user.leetcodeUsername || null;

  if (!cleaned) {
    if (!allowUnlink) {
      return {
        ok: false,
        status: 400,
        error: 'Please enter a valid LeetCode username.',
      };
    }

    invalidateUserSyncState(user._id, previousUsername);

    if (previousUsername || (user.progress && user.progress.length > 0)) {
      user.leetcodeUsernameHistory = user.leetcodeUsernameHistory || [];
      user.leetcodeUsernameHistory.push({
        previousUsername,
        newUsername: null,
        changedBy: actorUser?._id || user._id,
        changedByRole: actorUser?.role || user.role,
        changedAt: new Date(),
        previousSolvedCount: (user.progress || []).filter((p) => p.status === 'solved').length,
        archivedProgress: (user.progress || []).map((p) => ({ ...p })),
      });
    }

    user.leetcodeUsername = null;
    user.leetcodeUsernameLower = undefined;
    user.progress = [];
    user.leetcodeSync = {
      status: 'unlinked',
      lastSyncedAt: null,
      lastError: null,
      lastCheckedCount: 0,
      partialHistory: false,
    };

    await user.save();
  lastUserSyncRequestAt.set(String(user._id), Date.now());
    const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
    return {
      ok: true,
      status: 200,
      user,
      previousUsername,
      usernameChanged: Boolean(previousUsername),
      syncResult: {
        ok: true,
        syncStatus: 'unlinked',
        summary: computeProgressSummary(problems, user.progress, user.leetcodeSync),
        newlySolved: [],
        newlyReviewed: [],
      },
    };
  }

  if (!isValidLeetCodeUsernameFormat(cleaned)) {
    return {
      ok: false,
      status: 400,
      error: 'LeetCode username must be 1–30 characters (letters, numbers, _ or -).',
    };
  }

  const existingOwner = await User.findOne({
    _id: { $ne: user._id },
    leetcodeUsername: new RegExp(`^${escapeRegex(cleaned)}$`, 'i'),
  })
    .select('_id')
    .lean();

  if (existingOwner) {
    return {
      ok: false,
      status: 409,
      error: duplicateErrorMessage,
    };
  }

  // Always fetch fresh live LeetCode profile & submissions before mutating account progress
  invalidateUserSyncState(user._id, previousUsername);
  invalidateUserSyncState(user._id, cleaned);

  const lcData = await fetchPublicLeetCodeData(cleaned, { limit: 20, bypassCache: true });
  if (!lcData.ok) {
    const status = lcData.reason === 'UNAVAILABLE' ? 503 : 400;
    return {
      ok: false,
      status,
      reason: lcData.reason,
      error:
        lcData.reason === 'UNAVAILABLE'
          ? `${lcData.error} Existing username and verified progress were preserved.`
          : lcData.error,
    };
  }

  const canonical = lcData.username || cleaned;

  // Check canonical uniqueness too in case casing/redirect canonicalized differently
  const canonicalOwner = await User.findOne({
    _id: { $ne: user._id },
    leetcodeUsername: new RegExp(`^${escapeRegex(canonical)}$`, 'i'),
  })
    .select('_id')
    .lean();

  if (canonicalOwner) {
    return {
      ok: false,
      status: 409,
      error: duplicateErrorMessage,
    };
  }

  const isUsernameChanged =
    (previousUsername || '').toLowerCase() !== canonical.toLowerCase();

  if (isUsernameChanged && (previousUsername || (user.progress && user.progress.length > 0))) {
    user.leetcodeUsernameHistory = user.leetcodeUsernameHistory || [];
    user.leetcodeUsernameHistory.push({
      previousUsername,
      newUsername: canonical,
      changedBy: actorUser?._id || user._id,
      changedByRole: actorUser?.role || user.role,
      changedAt: new Date(),
      previousSolvedCount: (user.progress || []).filter((p) => p.status === 'solved').length,
      archivedProgress: (user.progress || []).map((p) => ({
        lcNumber: p.lcNumber,
        status: p.status,
        submissionId: p.submissionId || null,
        source: p.source || null,
        updatedAt: p.updatedAt || new Date(),
      })),
    });
  }

  const problems = await Problem.find({}).sort({ module: 1, order: 1 }).lean();
  // Never carry forward solved-problem records from a previous LeetCode username
  const baseProgress = isUsernameChanged ? [] : user.progress;

  const {
    progress: nextProgress,
    newlySolved,
    newlyReviewed,
    matchedSubmissions,
    partialHistory,
  } = applyLeetCodeDataToProgress(problems, baseProgress, lcData);

  user.leetcodeUsername = canonical;
  user.leetcodeUsernameLower = canonical.toLowerCase();
  user.progress = nextProgress;
  user.leetcodeSync = {
    status: 'ok',
    lastSyncedAt: new Date(),
    lastError: null,
    lastCheckedCount: matchedSubmissions,
    partialHistory,
  };

  await user.save();
  lastUserSyncRequestAt.set(String(user._id), Date.now());

  const summary = computeProgressSummary(problems, user.progress, user.leetcodeSync);
  console.info('[VCC Sync] LeetCode username assigned & synced:', {
    userId: String(user._id),
    role: user.role,
    previousUsername,
    newUsername: canonical,
    changedByRole: actorUser?.role || user.role,
    resetPreviousProgress: isUsernameChanged,
    solvedCount: summary.solvedCount,
    partialHistory,
  });

  return {
    ok: true,
    status: 200,
    user,
    previousUsername,
    usernameChanged: isUsernameChanged,
    syncResult: {
      ok: true,
      syncStatus: 'ok',
      leetcodeSync: user.leetcodeSync,
      summary,
      newlySolved,
      newlyReviewed,
    },
  };
}

export async function maybeOpportunisticSync(
  user,
  { bypassStale = false, problems = null } = {}
) {
  if (!user || !user.leetcodeUsername) return null;
  if (bypassStale) {
    return syncUserLeetCodeProgress(user._id, {
      force: false,
      bypassCache: true,
      problems,
      user,
    });
  }
  const cfg = getConfig();
  const last = user.leetcodeSync?.lastSyncedAt
    ? new Date(user.leetcodeSync.lastSyncedAt).getTime()
    : 0;
  if (Date.now() - last < cfg.autoRefreshStaleMs && user.leetcodeSync?.status === 'ok') {
    return null;
  }
  return syncUserLeetCodeProgress(user._id, {
    force: false,
    bypassCache: false,
    problems,
    user,
  });
}
