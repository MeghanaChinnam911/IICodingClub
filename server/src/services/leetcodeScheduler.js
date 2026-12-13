import User from '../models/User.js';
import { syncUserLeetCodeProgress } from './leetcodeService.js';

let schedulerHandle = null;
let cycleRunning = false;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runSyncCycle() {
  if (cycleRunning) return { skipped: true };
  cycleRunning = true;

  try {
    const batchLimit = Number(process.env.LEETCODE_SCHEDULER_BATCH || 15);
    const delayMs = Number(process.env.LEETCODE_SCHEDULER_DELAY_MS || 1200);

    const users = await User.find({
      leetcodeUsername: { $nin: [null, ''] },
    })
      .sort({ 'leetcodeSync.lastSyncedAt': 1 })
      .limit(batchLimit)
      .select('_id role leetcodeUsername')
      .lean();

    let synced = 0;
    for (const u of users) {
      try {
        await syncUserLeetCodeProgress(u._id, { force: false, bypassCache: true });
        synced += 1;
      } catch (err) {
        console.warn('[VCC Scheduler] Sync failed for user:', u._id, err?.message || err);
      }
      if (delayMs > 0) {
        await sleep(delayMs);
      }
    }
    return { synced };
  } finally {
    cycleRunning = false;
  }
}

export function startLeetCodeScheduler() {
  if (process.env.LEETCODE_SCHEDULER_ENABLED === 'false') {
    return null;
  }
  if (schedulerHandle) return schedulerHandle;

  const intervalMs = Number(process.env.LEETCODE_SYNC_INTERVAL_MS || 5 * 60 * 1000);
  schedulerHandle = setInterval(() => {
    runSyncCycle().catch((err) => {
      console.error('[VCC Scheduler] Cycle error:', err?.message || err);
    });
  }, intervalMs);

  // Unref so tests or clean exits don't hang on timer
  if (typeof schedulerHandle.unref === 'function') {
    schedulerHandle.unref();
  }

  console.info(`[VCC Scheduler] Background LeetCode sync active (every ${Math.round(intervalMs / 1000)}s).`);
  return schedulerHandle;
}

export function stopLeetCodeScheduler() {
  if (schedulerHandle) {
    clearInterval(schedulerHandle);
    schedulerHandle = null;
  }
}
