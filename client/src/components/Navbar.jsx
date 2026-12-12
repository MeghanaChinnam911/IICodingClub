import {
  Code2,
  BookOpen,
  Compass,
  Trophy,
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';

export default function Navbar({
  user,
  activeTab,
  setActiveTab,
  darkMode,
  toggleDarkMode,
  onLogout,
}) {
  const navItems = [
    { id: 'problems', label: 'Problem Hub', icon: BookOpen },
    { id: 'syllabus', label: 'Syllabus', icon: Compass },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  if (user.role === 'coordinator') {
    navItems.push({ id: 'admin', label: 'Coordinator', icon: ShieldCheck });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Code2 className="w-5 h-5" />
          </div>
          <div className="truncate">
            <div className="font-bold text-sm sm:text-base leading-tight truncate">
              Vignan Coding Club
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              DSA Program • 104 Problems
            </div>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User + Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex flex-col items-end text-right mr-1">
            <span className="text-xs font-semibold leading-tight flex items-center gap-1.5">
              {user.role === 'coordinator' ? user.name : user.regNo}
              {user.role === 'coordinator' && (
                <span className="px-1.5 py-0.5 text-[10px] rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold">
                  COORDINATOR
                </span>
              )}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {user.role === 'coordinator'
                ? user.email
                : `${user.name} • Section ${user.section}`}
            </span>
          </div>

          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          <button
            onClick={onLogout}
            className="p-2 sm:px-3 sm:py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden lg:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav Bar */}
      <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around gap-1 bg-white dark:bg-slate-900 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap transition ${
                active
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
