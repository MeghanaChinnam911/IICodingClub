(() => {
  if (window.__vccInterceptorLoaded) return;
  window.__vccInterceptorLoaded = true;

  const submittedSlugById = new Map();
  const originalFetch = window.fetch;
  const originalXhrOpen = XMLHttpRequest.prototype.open;
  const originalXhrSend = XMLHttpRequest.prototype.send;

  console.info('[VCC Interceptor] Active on LeetCode:', window.location.href);

  function extractSlugFromPath(pathname = window.location.pathname) {
    const match = String(pathname).match(/\/problems\/([a-z0-9-]+)/i);
    return match ? match[1].toLowerCase() : null;
  }

  function extractUrl(input, responseUrl) {
    if (responseUrl) return responseUrl;
    if (typeof input === 'string') return input;
    if (input instanceof URL) return input.href;
    if (input && typeof input.url === 'string') return input.url;
    return '';
  }

  function postAcceptedEvent({ submissionId, slug, questionFrontendId, sourceType }) {
    const id = String(submissionId || '').trim();
    const cleanSlug = slug ? String(slug).trim().toLowerCase() : null;
    if (!/^\d+$/.test(id) || (!cleanSlug && !questionFrontendId)) return;

    console.info('[VCC Interceptor] Accepted submission detected:', {
      sourceType,
      submissionId: id,
      slug: cleanSlug,
      questionFrontendId: questionFrontendId || null,
    });

    window.postMessage(
      {
        source: 'VCC_LC_ACCEPTED',
        slug: cleanSlug,
        questionFrontendId: questionFrontendId ? Number(questionFrontendId) : null,
        submissionId: id,
        verdict: 'Accepted',
        statusCode: 10,
        detectedBy: sourceType,
      },
      window.location.origin
    );
  }

  function inspectSingleGraphqlPayload(payload) {
    const root = payload?.data;
    if (!root || typeof root !== 'object') return;

    const submitInfo = root.submitSolution || root.submitCode;
    if (submitInfo?.submissionId && /^\d+$/.test(String(submitInfo.submissionId))) {
      const slug = extractSlugFromPath();
      if (slug) submittedSlugById.set(String(submitInfo.submissionId), slug);
    }

    const sub =
      root.submissionDetails ||
      root.submissionDetail ||
      root.checkSubmission ||
      root.submissionInfo;
    if (sub && typeof sub === 'object') {
      const statusDisplay = String(sub.statusDisplay || '').trim().toLowerCase();
      const statusOk =
        (Number(sub.statusCode) === 10 && (!statusDisplay || statusDisplay === 'accepted')) ||
        statusDisplay === 'accepted';

      if (statusOk && sub.id && /^\d+$/.test(String(sub.id))) {
        const subId = String(sub.id);
        const slug =
          sub.question?.titleSlug ||
          submittedSlugById.get(subId) ||
          extractSlugFromPath();
        postAcceptedEvent({
          submissionId: subId,
          slug,
          questionFrontendId: sub.question?.questionFrontendId || null,
          sourceType: 'graphql-submissionDetails',
        });
      }
    }
  }

  function inspectPayload(reqUrl, data) {
    if (!data || typeof data !== 'object') return;
    const urlStr = String(reqUrl || '');

    // 1. Track POST /problems/<slug>/submit/ -> maps submission_id to slug reliably
    const submitMatch = urlStr.match(/\/problems\/([a-z0-9-]+)\/submit\/?/i);
    if (submitMatch && data.submission_id && /^\d+$/.test(String(data.submission_id))) {
      const subId = String(data.submission_id);
      const slug = submitMatch[1].toLowerCase();
      submittedSlugById.set(subId, slug);
      console.info('[VCC Interceptor] Tracked submit:', { submissionId: subId, slug });
      return;
    }

    // 2. Ignore Run Code / interpret_solution checks (sample tests, not Submit)
    if (
      urlStr.includes('runcode') ||
      urlStr.includes('interpret_solution') ||
      String(data.task_name || '').toLowerCase().includes('interpret')
    ) {
      return;
    }

    // 3. LeetCode submission polling check: /submissions/detail/<id>/check/
    const checkMatch = urlStr.match(/\/submissions\/(?:api\/)?detail\/(\d+)\/check\b/i);
    if (checkMatch) {
      const subId = checkMatch[1];
      if (data.state === 'SUCCESS' || data.finished === true) {
        console.info('[VCC Interceptor] Submission check finished:', {
          submissionId: subId,
          state: data.state,
          status_code: data.status_code,
          status_msg: data.status_msg,
          total_correct: data.total_correct,
          total_testcases: data.total_testcases,
        });
      }

      const isAccepted =
        (data.state === 'SUCCESS' || data.finished === true) &&
        data.status_msg === 'Accepted' &&
        Number(data.status_code) === 10 &&
        data.run_success !== false &&
        (data.total_testcases == null ||
          data.total_correct == null ||
          Number(data.total_correct) === Number(data.total_testcases));

      if (isAccepted) {
        const slug =
          data.question?.title_slug ||
          data.title_slug ||
          submittedSlugById.get(subId) ||
          extractSlugFromPath();
        postAcceptedEvent({
          submissionId: subId,
          slug,
          questionFrontendId: data.question?.question_frontend_id || null,
          sourceType: 'rest-check',
        });
      }
      return;
    }

    // 4. LeetCode GraphQL (supports single object and batched GraphQL arrays)
    if (urlStr.includes('/graphql')) {
      if (Array.isArray(data)) {
        for (const item of data) {
          inspectSingleGraphqlPayload(item);
        }
      } else {
        inspectSingleGraphqlPayload(data);
      }
    }
  }

  window.fetch = async function patchedFetch(...args) {
    const response = await originalFetch.apply(this, args);
    try {
      const reqUrl = extractUrl(args[0], response.url);
      if (
        response.ok &&
        (reqUrl.includes('/submissions/') ||
          reqUrl.includes('/submit') ||
          reqUrl.includes('/graphql'))
      ) {
        const data = await response.clone().json().catch(() => null);
        inspectPayload(reqUrl, data);
      }
    } catch {
      // Never interfere with LeetCode page execution
    }
    return response;
  };

  XMLHttpRequest.prototype.open = function patchedXhrOpen(method, url, ...rest) {
    this._vccUrl = typeof url === 'string' ? url : String(url || '');
    return originalXhrOpen.call(this, method, url, ...rest);
  };

  XMLHttpRequest.prototype.send = function patchedXhrSend(...args) {
    this.addEventListener('load', function onXhrLoad() {
      try {
        const reqUrl = this.responseURL || this._vccUrl || '';
        if (
          this.status >= 200 &&
          this.status < 300 &&
          (reqUrl.includes('/submissions/') ||
            reqUrl.includes('/submit') ||
            reqUrl.includes('/graphql'))
        ) {
          const parsed =
            typeof this.response === 'object' && this.response !== null
              ? this.response
              : JSON.parse(this.responseText);
          inspectPayload(reqUrl, parsed);
        }
      } catch {
        // Ignore non-JSON or unrelated XHR responses
      }
    });
    return originalXhrSend.apply(this, args);
  };
})();
