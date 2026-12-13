(() => {
  if (window.__vccPortalBridgeLoaded) return;
  window.__vccPortalBridgeLoaded = true;

  function computeDefaultApiBase() {
    const storedApiBase = localStorage.getItem('vcc_api_base');
    if (storedApiBase) return storedApiBase;
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return `${window.location.origin}/api`;
    }
    return 'https://iicodingclub.onrender.com/api';
  }

  function readStoredUserSummary() {
    try {
      const raw = localStorage.getItem('vcc_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async function syncStoredPortalToken() {
    try {
      const token = localStorage.getItem('vcc_token') || null;
      await chrome.runtime.sendMessage({
        type: 'PORTAL_AUTH_SYNC',
        token,
        apiBase: computeDefaultApiBase(),
        portalOrigin: window.location.origin,
        user: token ? readStoredUserSummary() : null,
      });
    } catch {
      // Ignore if extension context unavailable
    }
  }

  syncStoredPortalToken();
  window.postMessage({ source: 'VCC_PORTAL_PING' }, window.location.origin);

  window.addEventListener('storage', (event) => {
    if (
      event.key === 'vcc_token' ||
      event.key === 'vcc_api_base' ||
      event.key === 'vcc_user'
    ) {
      syncStoredPortalToken();
    }
  });

  window.addEventListener('message', async (event) => {
    if (event.source !== window || !event.data) return;
    if (event.data.source === 'VCC_PORTAL_AUTH') {
      try {
        await chrome.runtime.sendMessage({
          type: 'PORTAL_AUTH_SYNC',
          token: event.data.token || null,
          apiBase: event.data.apiBase || computeDefaultApiBase(),
          portalOrigin: window.location.origin,
          user: event.data.user || null,
        });
      } catch {
        // Ignore transient messaging errors
      }
    }
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (message && message.type === 'VCC_SOLVED_SYNC') {
      console.info('[VCC Portal Bridge] Received solved sync from extension:', {
        lcNumber: message.lcNumber,
        slug: message.slug,
        userId: message.userId,
      });
      window.postMessage(
        {
          source: 'VCC_EXTENSION_SOLVED',
          lcNumber: message.lcNumber,
          slug: message.slug,
          userStatus: 'solved',
          summary: message.summary || null,
          userId: message.userId || null,
        },
        window.location.origin
      );
    }
  });
})();
