(() => {
  if (window.__vccBridgeLoaded) return;
  window.__vccBridgeLoaded = true;

  const reportedDomIds = new Set();

  async function forwardAcceptedToBackground(payload) {
    try {
      console.info('[VCC Bridge] Forwarding Accepted submission to background:', payload);
      const res = await chrome.runtime.sendMessage({
        type: 'LC_ACCEPTED',
        slug: payload.slug,
        questionFrontendId: payload.questionFrontendId || null,
        submissionId: payload.submissionId,
        verdict: payload.verdict,
        statusCode: payload.statusCode,
        detectedBy: payload.detectedBy || 'fetch-hook',
      });
      console.info('[VCC Bridge] Background response:', res);
    } catch (err) {
      console.warn('[VCC Bridge] Failed to contact extension background:', err?.message || err);
    }
  }

  window.addEventListener('message', async (event) => {
    if (event.source !== window || !event.data) return;
    if (event.data.source !== 'VCC_LC_ACCEPTED') return;

    await forwardAcceptedToBackground(event.data);
  });

  // DOM fallback observer for modern LeetCode submission result pages (/problems/<slug>/submissions/<id>/)
  function checkDomAcceptedSubmission() {
    const pathMatch = window.location.pathname.match(
      /^\/problems\/([a-z0-9-]+)\/submissions\/(\d+)/i
    );
    if (!pathMatch) return;

    const slug = pathMatch[1].toLowerCase();
    const submissionId = pathMatch[2];
    if (reportedDomIds.has(submissionId)) return;

    const resultEl = document.querySelector('[data-e2e-locator="submission-result"]');
    if (!resultEl) return;

    const verdictText = (resultEl.textContent || '').trim().toLowerCase();
    if (verdictText === 'accepted' || verdictText.startsWith('accepted')) {
      reportedDomIds.add(submissionId);
      forwardAcceptedToBackground({
        slug,
        submissionId,
        verdict: 'Accepted',
        statusCode: 10,
        detectedBy: 'dom-observer',
      });
    }
  }

  const domObserver = new MutationObserver(() => {
    checkDomAcceptedSubmission();
  });

  if (document.documentElement) {
    domObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  checkDomAcceptedSubmission();
})();
