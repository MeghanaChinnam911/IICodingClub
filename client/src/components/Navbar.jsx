import { useState } from 'react';
import {
  BookOpen,
  Compass,
  Trophy,
  ShieldCheck,
  User as UserIcon,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import ClubLogo from './ClubLogo';

function getInitials(name) {
  const parts = String(name || 'VCC')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'V';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Navbar({
  user,
  activeTab,
  setActiveTab,
  darkMode,
  toggleDarkMode,
  onLogout,
  isOnline = true,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'problems', label: 'Problem Hub', icon: BookOpen },
    { id: 'syllabus', label: 'Syllabus', icon: Compass },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  if (user.role === 'coordinator') {
    navItems.push({ id: 'admin', label: 'Coordinator', icon: ShieldCheck });
  }

  navItems.push({ id: 'profile', label: 'Profile', icon: UserIcon });

  function selectTab(id) {
    setActiveTab(id);
    setMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left Brand Section */}
        <button
          type="button"
          onClick={() => selectTab(user.role === 'coordinator' ? 'admin' : 'problems')}
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 text-left cursor-pointer group"
        >
          <ClubLogo darkMode={darkMode} className="h-11 sm:h-12 w-auto" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="vcc-heading-main font-extrabold text-xs sm:text-sm tracking-wide leading-tight truncate uppercase text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                VIGNAN CODING CLUB
              </span>
              <span
                className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                  isOnline
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`}
                />
                {isOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
            <div className="text-[10px] sm:text-[11px] font-semibold tracking-widest text-indigo-600 dark:text-indigo-400 truncate uppercase">
              LEARN • CODE • GROW
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800'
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
          <button
            type="button"
            onClick={() => selectTab('profile')}
            title="View & Edit Profile"
            className="hidden sm:flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer text-right"
          >
            <div className="flex flex-col items-end">
              <span className="text-xs font-semibold leading-tight flex items-center gap-1.5 text-slate-900 dark:text-white">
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
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-indigo-100 dark:bg-indigo-950/70 flex items-center justify-center shrink-0">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  {getInitials(user.name)}
                </span>
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="hidden sm:flex p-2 sm:px-3 sm:py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-semibold items-center gap-1.5 transition cursor-pointer"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden lg:inline">Logout</span>
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Hamburger Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-indigo-100 dark:bg-indigo-950/70 flex items-center justify-center shrink-0">
                {user.profilePicture ? (
                  <img src={user.profilePicture} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                    {getInitials(user.name)}
                  </span>
                )}
              </div>
              <div className="text-xs">
                <div className="font-bold text-slate-900 dark:text-white">{user.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {user.regNo} • {user.role === 'coordinator' ? 'Coordinator' : `Sec ${user.section}`}
                </div>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onLogout();
            }}
            className="w-full px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </header>
  );
}
