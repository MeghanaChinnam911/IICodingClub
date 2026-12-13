import { useEffect, useRef, useState } from 'react';
import {
  MoreVertical,
  BookOpen,
  Compass,
  Trophy,
  CalendarDays,
  ShieldCheck,
  User as UserIcon,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import ClubLogo from './ClubLogo';

export default function CoordinatorNavbar({
  user,
  activeTab,
  setActiveTab,
  darkMode,
  toggleDarkMode,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef(null);

  const menuItems = [
    { id: 'problems', label: 'Problem Hub', icon: BookOpen },
    { id: 'syllabus', label: 'Syllabus', icon: Compass },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'events', label: 'Events', icon: CalendarDays },
    { id: 'admin', label: 'Coordinator Analytics', icon: ShieldCheck },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleOutsideClick(e) {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  function handleSelectOption(tabId) {
    setActiveTab(tabId);
    setMenuOpen(false);
  }

  function handleSelectLogout() {
    setMenuOpen(false);
    onLogout();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left Brand Section */}
        <button
          type="button"
          onClick={() => handleSelectOption('admin')}
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0 text-left cursor-pointer group"
        >
          <ClubLogo darkMode={darkMode} className="h-10 sm:h-11 w-auto" />
          <div className="min-w-0 leading-tight">
            <div className="vcc-heading-main font-extrabold text-xs sm:text-sm tracking-wide truncate uppercase text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors whitespace-nowrap">
              VIGNAN CODING CLUB
            </div>
            <div className="text-[10px] sm:text-[11px] font-semibold tracking-widest text-indigo-600 dark:text-indigo-400 truncate uppercase whitespace-nowrap">
              LEARN • CODE • GROW
            </div>
          </div>
        </button>

        {/* Right Section: Coordinator Label + Theme Toggle + Outermost Right 3-Dot Menu */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <span className="hidden sm:inline text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
            {user?.name || 'Program Coordinator'}
          </span>

          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Three-Dot Navigation Menu (at outermost right edge) */}
          <div ref={menuContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Open navigation menu"
              title="Navigation Menu"
              className={`p-2 rounded-xl border transition-all duration-150 cursor-pointer ${
                menuOpen
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            <div
              role="menu"
              aria-label="Coordinator Navigation"
              className={`absolute top-full right-0 mt-2 w-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1.5 z-50 origin-top-right transition-all duration-150 ${
                menuOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
              }`}
            >
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelectOption(item.id)}
                    className={`w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <div className="my-1 border-t border-slate-200 dark:border-slate-800" />

              <button
                type="button"
                role="menuitem"
                onClick={handleSelectLogout}
                className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
