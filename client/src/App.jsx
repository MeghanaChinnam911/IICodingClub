import { useEffect, useState, useCallback, useRef } from 'react';
import { API_BASE, apiRequest, getStoredToken, setStoredToken } from './utils/api';
import { normalizeClientStatus } from './utils/problemStatus';
import AuthView from './components/AuthView';
import Navbar from './components/Navbar';
import ProblemHub from './components/ProblemHub';
import SyllabusView from './components/SyllabusView';
import LeaderboardView from './components/LeaderboardView';
import CoordinatorDashboard from './components/CoordinatorDashboard';

function buildLocalSummary(problemList, moduleList) {
  const totalProblems = problemList.length;
  let solvedCount = 0;
  let reviewCount = 0;

  const modMap = new Map(
    (moduleList || []).map((m) => [
      m.id,
      {
        module: m.id,
        name: m.name,
        shortName: m.shortName,
        total: 0,
        solved: 0,
        review: 0,
        notStarted: 0,
        percentage: 0,
      },
    ])
  );

  for (const p of problemList) {
    let modEntry = modMap.get(p.module);
    if (!modEntry) {
      modEntry = {
        module: p.module,
        name: p.moduleName || `Module ${p.module}`,
        shortName: p.moduleName || `Mod ${p.module}`,
        total: 0,
        solved: 0,
        review: 0,
        notStarted: 0,
        percentage: 0,
      };
      modMap.set(p.module, modEntry);
    }
    modEntry.total += 1;

    const st = normalizeClientStatus(p.userStatus);
    if (st === 'solved') {
      solvedCount += 1;
      modEntry.solved += 1;
    } else if (st === 'review') {
      reviewCount += 1;
      modEntry.review += 1;
    }
  }

  const modules = Array.from(modMap.values()).map((m) => ({
    ...m,
    notStarted: Math.max(0, m.total - m.solved - m.review),
    percentage: m.total ? Math.round((m.solved / m.total) * 100) : 0,
  }));

  return {
    totalProblems,
    solvedCount,
    reviewCount,
    notStartedCount: Math.max(0, totalProblems - solvedCount - reviewCount),
    overallPercentage: totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0,
    modules,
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
  const [summary, setSummary] = useState(null);
  const [loadingProblems, setLoadingProblems] = useState(false);
  const requestSeqRef = useRef({});
  const problemsRef = useRef([]);
  problemsRef.current = problems;

  function toggleDarkMode() {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('vcc_theme', next ? 'dark' : 'light');
      return next;
    });
  }

  const fetchProblems = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoadingProblems(true);
    try {
      const data = await apiRequest('/problems');
      setProblems(data.problems || []);
      setModules(data.modules || []);
      setSummary(data.summary || null);
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoadingProblems(false);
    }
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
    if (user) {
      fetchProblems();
    }
  }, [user, fetchProblems]);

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
        requestSeqRef.current[lcNum] = (requestSeqRef.current[lcNum] || 0) + 1;
        const updated = problemsRef.current.map((p) =>
          p.lcNumber === lcNum ? { ...p, userStatus: 'solved' } : p
        );
        problemsRef.current = updated;
        setProblems(updated);
        setSummary(event.data.summary || buildLocalSummary(updated, modules));
      }
    }

    function handleVisibilityReturn() {
      if (document.visibilityState === 'visible') {
        fetchProblems({ silent: true });
      }
    }

    function handleWindowFocus() {
      fetchProblems({ silent: true });
    }

    window.addEventListener('message', handleExtensionMessage);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleVisibilityReturn);
    return () => {
      window.removeEventListener('message', handleExtensionMessage);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleVisibilityReturn);
    };
  }, [user, modules, fetchProblems]);

  function handleAuthSuccess(token, userObj) {
    setStoredToken(token);
    setUser(userObj);
    setActiveTab(userObj.role === 'coordinator' ? 'admin' : 'problems');
  }

  function handleLogout() {
    setStoredToken(null);
    setUser(null);
    setProblems([]);
    setSummary(null);
    setActiveTab('problems');
    publishPortalAuth(null);
  }

  async function handleOpenProblem(problem) {
    if (!problem) return;
    // Always open LeetCode immediately even if the progress API request fails
    window.open(problem.url, '_blank', 'noopener,noreferrer');

    const currentStatus = normalizeClientStatus(problem.userStatus);
    // Never downgrade Solved or redundantly rewrite Needs Review
    if (currentStatus !== null) return;

    const lcNumber = problem.lcNumber;
    const reqId = (requestSeqRef.current[lcNumber] || 0) + 1;
    requestSeqRef.current[lcNumber] = reqId;

    const target = problemsRef.current.find((p) => p.lcNumber === lcNumber);
    if (!target || normalizeClientStatus(target.userStatus) === null) {
      const updated = problemsRef.current.map((p) =>
        p.lcNumber === lcNumber ? { ...p, userStatus: 'review' } : p
      );
      problemsRef.current = updated;
      setProblems(updated);
      setSummary(buildLocalSummary(updated, modules));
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
      />
    );
  }

  return (
    <div className="min-h-screen vcc-main-bg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'problems' && (
          loadingProblems && problems.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Loading 104 DSA problems across 10 modules...
            </div>
          ) : (
            <ProblemHub
              problems={problems}
              modules={modules}
              summary={summary}
              onOpenProblem={handleOpenProblem}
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

        {activeTab === 'admin' && user.role === 'coordinator' && <CoordinatorDashboard />}
      </main>
    </div>
  );
}
