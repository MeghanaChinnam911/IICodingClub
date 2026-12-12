import { useEffect, useState, useCallback } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from './utils/api';
import AuthView from './components/AuthView';
import Navbar from './components/Navbar';
import ProblemHub from './components/ProblemHub';
import SyllabusView from './components/SyllabusView';
import LeaderboardView from './components/LeaderboardView';
import CoordinatorDashboard from './components/CoordinatorDashboard';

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
  const [updatingLc, setUpdatingLc] = useState(null);

  function toggleDarkMode() {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('vcc_theme', next ? 'dark' : 'light');
      return next;
    });
  }

  const fetchProblems = useCallback(async () => {
    setLoadingProblems(true);
    try {
      const data = await apiRequest('/problems');
      setProblems(data.problems || []);
      setModules(data.modules || []);
      setSummary(data.summary || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProblems(false);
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
  }

  async function handleUpdateStatus(lcNumber, nextStatus) {
    setUpdatingLc(lcNumber);
    setProblems((prev) =>
      prev.map((p) => (p.lcNumber === lcNumber ? { ...p, userStatus: nextStatus } : p))
    );
    try {
      const res = await apiRequest(`/problems/${lcNumber}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.summary) setSummary(res.summary);
    } catch (err) {
      console.error(err);
      fetchProblems();
    } finally {
      setUpdatingLc(null);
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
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
              onUpdateStatus={handleUpdateStatus}
              updatingLc={updatingLc}
            />
          )
        )}

        {activeTab === 'syllabus' && <SyllabusView />}

        {activeTab === 'leaderboard' && <LeaderboardView user={user} />}

        {activeTab === 'admin' && user.role === 'coordinator' && <CoordinatorDashboard />}
      </main>
    </div>
  );
}
