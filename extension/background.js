const PORTAL_PATTERNS = [
  'http://localhost:5173/*',
  'http://localhost:5000/*',
  'http://127.0.0.1:5173/*',
  'http://127.0.0.1:5000/*',
  'https://iicodingclub.onrender.com/*',
  'https://*.vercel.app/*',
];

const LEETCODE_PATTERNS = ['https://leetcode.com/*', 'https://www.leetcode.com/*'];

async function injectIntoAlreadyOpenTabs() {
  try {
    const lcTabs = await chrome.tabs.query({ url: LEETCODE_PATTERNS });
    for (const tab of lcTabs) {
      if (!tab.id) continue;
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['leetcode-interceptor.js'],
          world: 'MAIN',
        });
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['leetcode-bridge.js'],
        });
      } catch {
        // Ignore restricted or unloading tabs
      }
    }

    const portalTabs = await chrome.tabs.query({ url: PORTAL_PATTERNS });
    for (const tab of portalTabs) {
      if (!tab.id) continue;
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['portal-bridge.js'],
        });
      } catch {
        // Ignore restricted or unloading tabs
      }
    }
  } catch (err) {
    console.warn('[VCC Background] Failed to inject into open tabs:', err?.message || err);
  }
}

chrome.runtime?.onInstalled?.addListener(() => {
  injectIntoAlreadyOpenTabs();
});

async function notifyOpenPortalTabs(payload, portalOrigin) {
  const patterns = [...PORTAL_PATTERNS];
  if (portalOrigin && /^https?:\/\//i.test(portalOrigin)) {
    patterns.push(`${portalOrigin}/*`);
  }
  const uniquePatterns = Array.from(new Set(patterns));

  try {
    const tabs = await chrome.tabs.query({ url: uniquePatterns });
    console.info('[VCC Background] Notifying portal tabs:', tabs.length, payload);
    for (const tab of tabs) {
      if (!tab.id) continue;
      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: 'VCC_SOLVED_SYNC',
          ...payload,
        });
      } catch {
        // Tab may not have content script ready
      }
    }
  } catch (err) {
    console.warn('[VCC Background] Tab query failed:', err?.message || err);
  }
}

let pendingAuthSync = Promise.resolve();

async function handlePortalAuthSync(message) {
  const nextToken = message.token || null;
  const nextApiBase = message.apiBase || 'https://iicodingclub.onrender.com/api';
  const nextUser = message.user || null;
  const nextOrigin = message.portalOrigin || null;

  const { vccToken: prevToken, vccUser: prevUser, vccPortalOrigin: prevOrigin } =
    await chrome.storage.local.get(['vccToken', 'vccUser', 'vccPortalOrigin']);

  const tokenChanged = prevToken !== nextToken;
  const updates = {
    vccToken: nextToken,
    vccApiBase: nextApiBase,
    vccUser: nextToken ? nextUser || prevUser || null : null,
    vccPortalOrigin: nextOrigin || prevOrigin || null,
  };

  if (tokenChanged) {
    updates.syncedSubmissionIds = [];
    updates.lastSync = null;
    await chrome.action.setBadgeText({ text: '' });
    console.info('[VCC Background] Auth session updated:', {
      linked: Boolean(nextToken),
      user: updates.vccUser,
      apiBase: nextApiBase,
    });
  }

  await chrome.storage.local.set(updates);
}

async function recordSyncedSubmission(submissionId) {
  const { syncedSubmissionIds = [] } = await chrome.storage.local.get('syncedSubmissionIds');
  if (syncedSubmissionIds.includes(submissionId)) return;
  const next = [...syncedSubmissionIds, submissionId].slice(-200);
  await chrome.storage.local.set({ syncedSubmissionIds: next });
}

async function handleAcceptedSubmission(message) {
  await pendingAuthSync;
  const submissionId = String(message.submissionId || '').trim();
  const {
    vccToken,
    vccApiBase,
    vccUser,
    vccPortalOrigin,
    syncedSubmissionIds = [],
  } = await chrome.storage.local.get([
    'vccToken',
    'vccApiBase',
    'vccUser',
    'vccPortalOrigin',
    'syncedSubmissionIds',
  ]);
  const apiBase = vccApiBase || 'https://iicodingclub.onrender.com/api';

  console.info('[VCC Background] Received LC_ACCEPTED:', {
    slug: message.slug,
    lcNumber: message.questionFrontendId || null,
    submissionId,
    detectedBy: message.detectedBy,
    apiBase,
    user: vccUser || null,
  });

  if (submissionId && syncedSubmissionIds.includes(submissionId)) {
    console.info('[VCC Background] Submission already synced in this session:', submissionId);
    return { ok: true, deduplicated: true };
  }

  if (!vccToken) {
    console.warn('[VCC Background] No vccToken available — user not signed into VCC portal.');
    await chrome.storage.local.set({
      lastSync: {
        ok: false,
        reason: 'Sign in to the Vignan Coding Club portal first to link your account.',
        slug: message.slug,
        apiBase,
        at: new Date().toISOString(),
      },
    });
    return { ok: false, error: 'Not signed into portal' };
  }

  try {
    const endpoint = `${apiBase}/problems/verify-submission`;
    console.info('[VCC Background] Sending verification request:', endpoint);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);
    let res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${vccToken}`,
          'X-VCC-Extension': '1',
        },
        body: JSON.stringify({
          slug: message.slug,
          lcNumber: message.questionFrontendId || undefined,
          submissionId,
          verdict: message.verdict,
          statusCode: message.statusCode,
        }),
      });
    } finally {
      clearTimeout(timeoutId);
    }

    const data = await res.json().catch(() => ({}));
    console.info('[VCC Background] Backend response:', res.status, data);

    if (!res.ok) {
      if (res.status === 401) {
        await chrome.storage.local.set({
          vccToken: null,
          vccUser: null,
          syncedSubmissionIds: [],
        });
      }
      await chrome.storage.local.set({
        lastSync: {
          ok: false,
          reason: data.error || `Verification failed (HTTP ${res.status})`,
          slug: message.slug,
          apiBase,
          at: new Date().toISOString(),
        },
      });
      return { ok: false, status: res.status, error: data.error || 'Verification failed' };
    }

    if (submissionId) {
      await recordSyncedSubmission(submissionId);
    }

    await chrome.storage.local.set({
      lastSync: {
        ok: true,
        lcNumber: data.lcNumber,
        slug: data.slug,
        submissionId: data.submissionId,
        apiBase,
        at: new Date().toISOString(),
      },
    });

    await chrome.action.setBadgeText({ text: 'OK' });
    await chrome.action.setBadgeBackgroundColor({ color: '#059669' });

    await notifyOpenPortalTabs(
      {
        lcNumber: data.lcNumber,
        slug: data.slug,
        summary: data.summary,
        userId: vccUser?.id || null,
      },
      vccPortalOrigin
    );

    return { ok: true, data };
  } catch (err) {
    console.error('[VCC Background] Network/fetch error:', err);
    await chrome.storage.local.set({
      lastSync: {
        ok: false,
        reason: err.message || 'Network error while verifying submission',
        slug: message.slug,
        apiBase,
        at: new Date().toISOString(),
      },
    });
    return { ok: false, error: err.message };
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || !message.type) {
    sendResponse({ ok: false });
    return false;
  }

  if (message.type === 'PORTAL_AUTH_SYNC') {
    sendResponse({ ok: true });
    const prevSync = pendingAuthSync;
    pendingAuthSync = (async () => {
      await prevSync;
      try {
        await handlePortalAuthSync(message);
      } catch (err) {
        console.error('[VCC Background] PORTAL_AUTH_SYNC failed:', err);
      }
    })();
    return false;
  }

  if (message.type === 'LC_ACCEPTED') {
    // Acknowledge immediately so slow backend cold-starts never close the MV3 message channel;
    // keep-alive continues while handleAcceptedSubmission awaits fetch() and storage writes.
    sendResponse({ ok: true, queued: true });
    (async () => {
      try {
        await handleAcceptedSubmission(message);
      } catch (err) {
        console.error('[VCC Background] LC_ACCEPTED processing failed:', err);
      }
    })();
    return false;
  }

  sendResponse({ ok: false });
  return false;
});
