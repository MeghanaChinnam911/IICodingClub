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
    <header className="vcc-navbar sticky top-0 z-30 border-b transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-[60px] flex items-center justify-between gap-3">
        {/* Left Brand Section */}
        <button
          type="button"
          onClick={() => handleSelectOption('admin')}
          className="flex items-center gap-2.5 min-w-0 shrink-0 text-left cursor-pointer group rounded-[2px]"
        >
          <ClubLogo darkMode={true} className="h-9 sm:h-10 w-auto" />
          <div className="min-w-0 leading-tight">
            <div className="font-bold text-xs sm:text-[13px] tracking-wide truncate uppercase text-white group-hover:text-[#A5B4FC] transition-colors whitespace-nowrap">
              Vignan Coding Club
            </div>
            <div className="text-[10px] font-medium tracking-[0.16em] text-[#A9B8DC] truncate uppercase whitespace-nowrap">
              Learn • Code • Grow
            </div>
          </div>
        </button>

        {/* Right Section */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-xs font-medium text-[#E2E8F0] whitespace-nowrap">
            {user?.name || 'Program Coordinator'}
          </span>

          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2 rounded-[3px] border border-white/15 hover:bg-white/10 text-[#E2E8F0] hover:text-white vcc-interactive cursor-pointer shrink-0"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-[#CBD5E1]" />
            )}
          </button>

          {/* Three-Dot Navigation Menu */}
          <div ref={menuContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Open navigation menu"
              title="Navigation Menu"
              className={`p-2 rounded-[3px] border vcc-interactive cursor-pointer ${
                menuOpen
                  ? 'bg-white/15 border-white/30 text-white'
                  : 'border-white/15 text-[#CBD5E1] hover:bg-white/10 hover:text-white'
              }`}
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            <div
              role="menu"
              aria-label="Coordinator Navigation"
              className={`absolute top-full right-0 mt-1.5 w-56 rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-white dark:bg-[#111827] shadow-lg py-1 z-50 origin-top-right transition-all duration-150 ${
                menuOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-98 -translate-y-1 pointer-events-none'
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
                    className={`w-full px-3.5 py-2 text-left text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#4F46E5]/10 dark:bg-[#818CF8]/15 text-[#4F46E5] dark:text-[#818CF8] font-semibold'
                        : 'text-[#101C3D] dark:text-[#E2E8F0] hover:bg-[#F7F8FC] dark:hover:bg-[#182235]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <div className="my-1 border-t border-[#E5EAF2] dark:border-[#293548]" />

              <button
                type="button"
                role="menuitem"
                onClick={handleSelectLogout}
                className="w-full px-3.5 py-2 text-left text-xs font-medium flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/35 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
