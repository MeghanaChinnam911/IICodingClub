import { useEffect, useState, useCallback, useRef } from 'react';
import { API_BASE, apiRequest, getStoredToken, setStoredToken } from './utils/api';
import { normalizeClientStatus } from './utils/problemStatus';
import AuthView from './components/AuthView';
import Navbar from './components/Navbar';
import CoordinatorNavbar from './components/CoordinatorNavbar';
import ProblemHub from './components/ProblemHub';
import SyllabusView from './components/SyllabusView';
import LeaderboardView from './components/LeaderboardView';
import CoordinatorDashboard from './components/CoordinatorDashboard';
import CoordinatorLeetCodeModal from './components/CoordinatorLeetCodeModal';
import ProfileView from './components/ProfileView';
import EventsView from './components/EventsView';
import Footer from './components/Footer';

function buildLocalSummary(problemList, moduleList, beginnerTopicList) {
  const beginnerProblems = problemList.filter((p) => p.curriculum === 'beginner');
  const advancedProblems = problemList.filter((p) => p.curriculum !== 'beginner');

  const computeGroup = (items, defs, keyField) => {
    let solvedCount = 0;
    let reviewCount = 0;
    const map = new Map(
      (defs || []).map((d) => [
        d.id,
        {
          [keyField]: d.id,
          module: d.id,
          name: d.name,
          shortName: d.shortName,
          total: 0,
          solved: 0,
          review: 0,
          notStarted: 0,
          percentage: 0,
        },
      ])
    );

    for (const p of items) {
      let entry = map.get(p.module);
      if (!entry) {
        entry = {
          [keyField]: p.module,
          module: p.module,
          name: p.moduleName || `Module ${p.module}`,
          shortName: p.moduleName || `Mod ${p.module}`,
          total: 0,
          solved: 0,
          review: 0,
          notStarted: 0,
          percentage: 0,
        };
        map.set(p.module, entry);
      }
      entry.total += 1;
      const st = normalizeClientStatus(p.userStatus);
      if (st === 'solved') {
        solvedCount += 1;
        entry.solved += 1;
      } else if (st === 'review') {
        reviewCount += 1;
        entry.review += 1;
      }
    }

    const breakdown = Array.from(map.values()).map((m) => ({
      ...m,
      notStarted: Math.max(0, m.total - m.solved - m.review),
      percentage: m.total ? Math.round((m.solved / m.total) * 100) : 0,
    }));

    const totalProblems = items.length;
    return {
      totalProblems,
      solvedCount,
      reviewCount,
      notStartedCount: Math.max(0, totalProblems - solvedCount - reviewCount),
      overallPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
      breakdown,
    };
  };

  const beg = computeGroup(beginnerProblems, beginnerTopicList, 'topic');
  const adv = computeGroup(advancedProblems, moduleList, 'module');

  const totalProblems = beg.totalProblems + adv.totalProblems;
  const solvedCount = beg.solvedCount + adv.solvedCount;
  const reviewCount = beg.reviewCount + adv.reviewCount;

  return {
    totalProblems,
    solvedCount,
    reviewCount,
    notStartedCount: Math.max(0, totalProblems - solvedCount - reviewCount),
    overallPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
    modules: adv.breakdown,
    beginner: {
      totalProblems: beg.totalProblems,
      solvedCount: beg.solvedCount,
      reviewCount: beg.reviewCount,
      notStartedCount: beg.notStartedCount,
      overallPercentage: beg.overallPercentage,
      topics: beg.breakdown,
    },
    advanced: {
      totalProblems: adv.totalProblems,
      solvedCount: adv.solvedCount,
      reviewCount: adv.reviewCount,
      notStartedCount: adv.notStartedCount,
      overallPercentage: adv.overallPercentage,
      modules: adv.breakdown,
    },
  };
}

function resolveAbsoluteApiBase() {
  if (API_BASE.startsWith('http://') || API_BASE.startsWith('https://')) {
    return API_BASE;
  }
  return `${window.location.origin}${API_BASE}`;
}

export default function App() {
  const [darkMode, setDarkMode] = useState(() =>
    document.documentElement.classList.contains('dark')
  );
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getStoredToken()));
  const [activeTab, setActiveTab] = useState('problems');

  const [problems, setProblems] = useState([]);
  const [modules, setModules] = useState([]);
  const [beginnerTopics, setBeginnerTopics] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loadingProblems, setLoadingProblems] = useState(false);
  const [syncingLc, setSyncingLc] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState(null);
  const [showCoordinatorLcPrompt, setShowCoordinatorLcPrompt] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const requestSeqRef = useRef({});
  const problemsRef = useRef([]);
  const pendingReturnSyncRef = useRef(false);
  const lastReturnSyncAtRef = useRef(0);
  const followUpSyncTimerRef = useRef(null);
  problemsRef.current = problems;

  function toggleDarkMode() {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('vcc_theme', next ? 'dark' : 'light');
      return next;
    });
  }

  const fetchProblems = useCallback(async ({ silent = false, noSync = false, forceReturnSync = false } = {}) => {
    if (!silent) setLoadingProblems(true);
    try {
      const path = noSync
        ? '/problems?nosync=1'
        : forceReturnSync
        ? '/problems?sync=1'
        : '/problems';
      const data = await apiRequest(path);
      setProblems(data.problems || []);
      setModules(data.modules || []);
      setBeginnerTopics(data.beginnerTopics || []);
      setSummary(data.summary || null);
      if (data.leetcodeSync !== undefined || data.leetcodeUsername !== undefined) {
        setUser((prev) => {
          if (!prev) return prev;
          const nextLc =
            data.leetcodeUsername !== undefined ? data.leetcodeUsername : prev.leetcodeUsername;
          const nextSync = data.leetcodeSync || prev.leetcodeSync;
          if (
            nextLc === prev.leetcodeUsername &&
            JSON.stringify(nextSync) === JSON.stringify(prev.leetcodeSync)
          ) {
            return prev;
          }
          return {
            ...prev,
            leetcodeUsername: nextLc,
            leetcodeSync: nextSync,
          };
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoadingProblems(false);
    }
  }, []);

  useEffect(() => {
    function syncNet() {
      setIsOnline(navigator.onLine);
    }
    window.addEventListener('online', syncNet);
    window.addEventListener('offline', syncNet);
    apiRequest('/health')
      .then(() => setIsOnline(true))
      .catch(() => setIsOnline(navigator.onLine));
    return () => {
      window.removeEventListener('online', syncNet);
      window.removeEventListener('offline', syncNet);
    };
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    apiRequest('/auth/me')
      .then((res) => {
        setUser(res.user);
        if (res.user?.role === 'coordinator' && !res.user?.leetcodeUsername) {
          const dismissed = sessionStorage.getItem(
            `vcc_coord_lc_prompt_dismissed_${res.user.id}`
          );
          if (!dismissed) {
            setShowCoordinatorLcPrompt(true);
          }
        }
      })
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchProblems();
    }
  }, [user?.id, fetchProblems]);

  // Sync auth context with optional verification browser extension & receive live verified solves
  const publishPortalAuth = useCallback((authUser) => {
    const apiBase = resolveAbsoluteApiBase();
    const token = authUser ? getStoredToken() : null;
    const userSummary =
      authUser && token
        ? {
            id: String(authUser.id),
            role: authUser.role,
            label: authUser.role === 'coordinator' ? authUser.name : authUser.regNo,
          }
        : null;

    localStorage.setItem('vcc_api_base', apiBase);
    if (userSummary) {
      localStorage.setItem('vcc_user', JSON.stringify(userSummary));
    } else {
      localStorage.removeItem('vcc_user');
    }

    window.postMessage(
      {
        source: 'VCC_PORTAL_AUTH',
        token,
        apiBase,
        user: userSummary,
      },
      window.location.origin
    );
  }, []);

  useEffect(() => {
    publishPortalAuth(user);
  }, [user, publishPortalAuth]);

  useEffect(() => {
    function handlePortalPing(event) {
      if (event.source !== window || !event.data) return;
      if (event.data.source === 'VCC_PORTAL_PING') {
        publishPortalAuth(user);
      }
    }
    function handleStorageChange(event) {
      if (event.key !== 'vcc_token') return;
      if (!event.newValue) {
        setUser(null);
        setProblems([]);
        setSummary(null);
        setActiveTab('problems');
      } else {
        apiRequest('/auth/me')
          .then((res) => setUser(res.user))
          .catch(() => setUser(null));
      }
    }
    window.addEventListener('message', handlePortalPing);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('message', handlePortalPing);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [user, publishPortalAuth]);

  const hasReviewProblems = problems.some(
    (p) => normalizeClientStatus(p.userStatus) === 'review'
  );

  useEffect(() => {
    if (!user) return undefined;

    function handleExtensionMessage(event) {
      if (event.source !== window || !event.data) return;
      if (event.data.source === 'VCC_EXTENSION_SOLVED') {
        if (event.data.userId && String(event.data.userId) !== String(user.id)) {
          return;
        }
        const lcNum = Number(event.data.lcNumber);
        if (!lcNum) return;
        console.info('[VCC Portal] Live Solved update received from extension:', {
          lcNumber: lcNum,
          userId: user.id,
          role: user.role,
        });
        pendingReturnSyncRef.current = false;
        if (followUpSyncTimerRef.current) {
          clearTimeout(followUpSyncTimerRef.current);
          followUpSyncTimerRef.current = null;
        }
        requestSeqRef.current[lcNum] = (requestSeqRef.current[lcNum] || 0) + 1;
        const updated = problemsRef.current.map((p) =>
          p.lcNumber === lcNum ? { ...p, userStatus: 'solved' } : p
        );
        problemsRef.current = updated;
        setProblems(updated);
        setSummary(event.data.summary || buildLocalSummary(updated, modules, beginnerTopics));
      }
    }

    function triggerReturnSync() {
      const now = Date.now();
      if (now - lastReturnSyncAtRef.current < 350) return;
      lastReturnSyncAtRef.current = now;

      const shouldForce = pendingReturnSyncRef.current;
      pendingReturnSyncRef.current = false;
      fetchProblems({ silent: true, forceReturnSync: shouldForce });

      // Follow-up fast check 2.5s after returning from LeetCode in case judging or
      // LeetCode's recentAcSubmissionList finished slightly after tab focus.
      if (shouldForce && user.leetcodeUsername) {
        if (followUpSyncTimerRef.current) clearTimeout(followUpSyncTimerRef.current);
        followUpSyncTimerRef.current = setTimeout(() => {
          followUpSyncTimerRef.current = null;
          if (document.visibilityState === 'visible') {
            fetchProblems({ silent: true, forceReturnSync: true });
          }
        }, 2500);
      }
    }

    function handleVisibilityReturn() {
      if (document.visibilityState === 'visible') {
        triggerReturnSync();
      }
    }

    function handleWindowFocus() {
      triggerReturnSync();
    }

    const pollIntervalMs = hasReviewProblems ? 4000 : 20000;
    const autoPollTimer = user.leetcodeUsername
      ? setInterval(() => {
          if (document.visibilityState === 'visible') {
            fetchProblems({ silent: true, forceReturnSync: hasReviewProblems });
          }
        }, pollIntervalMs)
      : null;

    window.addEventListener('message', handleExtensionMessage);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleVisibilityReturn);
    return () => {
      if (autoPollTimer) clearInterval(autoPollTimer);
      if (followUpSyncTimerRef.current) {
        clearTimeout(followUpSyncTimerRef.current);
        followUpSyncTimerRef.current = null;
      }
      window.removeEventListener('message', handleExtensionMessage);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleVisibilityReturn);
    };
  }, [user, modules, beginnerTopics, hasReviewProblems, fetchProblems]);

  function handleAuthSuccess(token, userObj) {
    setStoredToken(token);
    setUser(userObj);
    setSyncFeedback(null);
    setActiveTab(userObj.role === 'coordinator' ? 'admin' : 'problems');
    if (userObj.role === 'coordinator' && !userObj.leetcodeUsername) {
      sessionStorage.removeItem(`vcc_coord_lc_prompt_dismissed_${userObj.id}`);
      setShowCoordinatorLcPrompt(true);
    } else {
      setShowCoordinatorLcPrompt(false);
    }
  }

  function handleDismissCoordinatorLcPrompt() {
    if (user?.id) {
      sessionStorage.setItem(`vcc_coord_lc_prompt_dismissed_${user.id}`, '1');
    }
    setShowCoordinatorLcPrompt(false);
  }

  function handleLogout() {
    setStoredToken(null);
    setUser(null);
    setProblems([]);
    setSummary(null);
    setSyncFeedback(null);
    setShowCoordinatorLcPrompt(false);
    setActiveTab('problems');
    publishPortalAuth(null);
  }

  async function handleSaveLeetCodeUsername(username) {
    setSyncFeedback(null);
    const res = await apiRequest('/auth/leetcode', {
      method: 'PATCH',
      body: JSON.stringify({ leetcodeUsername: username }),
    });
    if (res.user) {
      setUser(res.user);
      if (res.user.leetcodeUsername) {
        sessionStorage.removeItem(`vcc_coord_lc_prompt_dismissed_${res.user.id}`);
        setShowCoordinatorLcPrompt(false);
      }
    }
    await fetchProblems({ silent: true, noSync: true });
    return res;
  }

  async function handleUpdateProfile(profilePayload) {
    setSyncFeedback(null);
    const res = await apiRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(profilePayload),
    });
    if (res.user) {
      setUser(res.user);
      if (res.user.leetcodeUsername) {
        sessionStorage.removeItem(`vcc_coord_lc_prompt_dismissed_${res.user.id}`);
        setShowCoordinatorLcPrompt(false);
      }
    }
    await fetchProblems({ silent: true, noSync: true });
    return res;
  }

  async function handleSyncNow() {
    setSyncingLc(true);
    setSyncFeedback(null);
    try {
      const res = await apiRequest('/problems/sync', { method: 'POST' });
      if (res.problems) {
        problemsRef.current = res.problems;
        setProblems(res.problems);
      }
      if (res.modules) setModules(res.modules);
      if (res.beginnerTopics) setBeginnerTopics(res.beginnerTopics);
      if (res.summary) setSummary(res.summary);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              leetcodeUsername:
                res.leetcodeUsername !== undefined
                  ? res.leetcodeUsername
                  : prev.leetcodeUsername,
              leetcodeSync: res.leetcodeSync || prev.leetcodeSync,
            }
          : prev
      );
      if (!res.ok) {
        setSyncFeedback({
          ok: false,
          text: res.error || 'LeetCode sync is currently unavailable.',
        });
      } else if (res.rateLimited) {
        setSyncFeedback({ ok: false, text: res.error });
      } else {
        const parts = [];
        if (res.newlySolved?.length) parts.push(`${res.newlySolved.length} newly solved`);
        if (res.newlyReviewed?.length) parts.push(`${res.newlyReviewed.length} need review`);
        setSyncFeedback({
          ok: true,
          text: parts.length
            ? `Sync complete: ${parts.join(', ')}.`
            : 'Sync complete: all visible curriculum statuses are up to date.',
        });
      }
    } catch (err) {
      setSyncFeedback({ ok: false, text: err.message || 'Synchronization failed.' });
    } finally {
      setSyncingLc(false);
    }
  }

  async function handleOpenProblem(problem) {
    if (!problem) return;
    pendingReturnSyncRef.current = true;
    // Always open LeetCode immediately even if the progress API request fails
    window.open(problem.url, '_blank', 'noopener,noreferrer');

    const currentStatus = normalizeClientStatus(problem.userStatus);
    // Never downgrade Solved or redundantly rewrite Need Review
    if (currentStatus === 'solved' || currentStatus === 'review') return;

    const lcNumber = problem.lcNumber;
    const reqId = (requestSeqRef.current[lcNumber] || 0) + 1;
    requestSeqRef.current[lcNumber] = reqId;

    const target = problemsRef.current.find((p) => p.lcNumber === lcNumber);
    const targetStatus = target ? normalizeClientStatus(target.userStatus) : null;
    if (targetStatus !== 'solved' && targetStatus !== 'review') {
      const updated = problemsRef.current.map((p) =>
        p.lcNumber === lcNumber ? { ...p, userStatus: 'review' } : p
      );
      problemsRef.current = updated;
      setProblems(updated);
      setSummary(buildLocalSummary(updated, modules, beginnerTopics));
    }

    try {
      const res = await apiRequest(`/problems/${lcNumber}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'open' }),
      });
      if (requestSeqRef.current[lcNumber] === reqId) {
        if (res.userStatus !== undefined) {
          setProblems((prev) =>
            prev.map((p) =>
              p.lcNumber === lcNumber ? { ...p, userStatus: res.userStatus } : p
            )
          );
        }
        if (res.summary) setSummary(res.summary);
      }
    } catch (err) {
      console.error(err);
      if (requestSeqRef.current[lcNumber] === reqId) {
        fetchProblems({ silent: true });
      }
    }
  }

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-sm">
        Loading Vignan Coding Club DSA Portal...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthView
        onAuthSuccess={handleAuthSuccess}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        isOnline={isOnline}
      />
    );
  }

  return (
    <div className="min-h-screen vcc-main-bg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {user.role === 'coordinator' ? (
        <CoordinatorNavbar
          user={user}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          onLogout={handleLogout}
        />
      ) : (
        <Navbar
          user={user}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          onLogout={handleLogout}
          isOnline={isOnline}
        />
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {user.role === 'coordinator' && !user.leetcodeUsername && showCoordinatorLcPrompt && (
          <CoordinatorLeetCodeModal
            user={user}
            onSaveUsername={handleSaveLeetCodeUsername}
            onDismiss={handleDismissCoordinatorLcPrompt}
          />
        )}
        {activeTab === 'problems' && (
          loadingProblems && problems.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Loading Vignan Coding Club DSA curricula...
            </div>
          ) : (
            <ProblemHub
              user={user}
              problems={problems}
              modules={modules}
              beginnerTopics={beginnerTopics}
              summary={summary}
              syncingLc={syncingLc}
              syncFeedback={syncFeedback}
              onSaveLeetCodeUsername={handleSaveLeetCodeUsername}
              onSyncNow={handleSyncNow}
              onOpenProblem={handleOpenProblem}
              onOpenProfile={() => setActiveTab('profile')}
            />
          )
        )}

        {activeTab === 'syllabus' && (
          <SyllabusView
            problems={problems}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {activeTab === 'leaderboard' && <LeaderboardView user={user} />}

        {activeTab === 'events' && <EventsView />}

        {activeTab === 'admin' && user.role === 'coordinator' && <CoordinatorDashboard />}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            summary={summary}
            syncingLc={syncingLc}
            onUpdateProfile={handleUpdateProfile}
            onSyncNow={handleSyncNow}
          />
        )}
      </main>

      <Footer
        darkMode={darkMode}
        isAuthenticated={true}
        user={user}
        onNavigate={setActiveTab}
      />
    </div>
  );
}
