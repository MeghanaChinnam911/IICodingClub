import { useState } from 'react';
import {
  BookOpen,
  Compass,
  Trophy,
  CalendarDays,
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
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'problems', label: 'Problem Hub', icon: BookOpen },
    { id: 'syllabus', label: 'Syllabus', icon: Compass },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'events', label: 'Events', icon: CalendarDays },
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
    <header className="vcc-navbar sticky top-0 z-30 border-b transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-[60px] flex items-center justify-between gap-4">
        {/* Left Brand Section */}
        <button
          type="button"
          onClick={() => selectTab(user.role === 'coordinator' ? 'admin' : 'problems')}
          className="flex items-center gap-2.5 shrink-0 text-left cursor-pointer group rounded-[2px]"
        >
          <ClubLogo darkMode={true} className="h-9 sm:h-10 w-auto" />
          <div className="leading-tight">
            <div className="font-bold text-xs sm:text-[13px] tracking-wide whitespace-nowrap uppercase text-white group-hover:text-[#A5B4FC] transition-colors">
              Vignan Coding Club
            </div>
            <div className="text-[10px] font-medium tracking-[0.16em] text-[#A9B8DC] whitespace-nowrap uppercase">
              Learn • Code • Grow
            </div>
          </div>
        </button>

        {/* Desktop Nav — Simple Horizontal Underline Items */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-stretch h-full gap-1 shrink-0"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                data-active={active}
                onClick={() => selectTab(item.id)}
                className="vcc-nav-link px-3 text-[13px] font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User + Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => selectTab('profile')}
            title="View & Edit Profile"
            className="hidden sm:flex items-center gap-2.5 px-2 py-1 rounded-[3px] hover:bg-white/[0.08] vcc-interactive cursor-pointer text-right"
          >
            <div className="flex flex-col items-end min-w-0">
              <span className="text-xs font-medium leading-tight flex items-center gap-1.5 text-white whitespace-nowrap">
                <span className={user.role === 'coordinator' ? '' : 'font-mono'}>
                  {user.role === 'coordinator' ? user.name : user.regNo}
                </span>
                {user.role === 'coordinator' && (
                  <span className="px-1.5 py-0.5 text-[10px] rounded-[2px] bg-indigo-500/25 text-indigo-200 font-medium">
                    Coordinator
                  </span>
                )}
              </span>
              <span className="text-[11px] text-[#A9B8DC] truncate max-w-[165px] lg:max-w-[200px]">
                {user.role === 'coordinator'
                  ? user.email
                  : `${user.name} • Section ${user.section}`}
              </span>
            </div>
            <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20 bg-white/10 flex items-center justify-center shrink-0">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] font-semibold text-white">
                  {getInitials(user.name)}
                </span>
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2 rounded-[3px] border border-white/15 hover:bg-white/10 text-[#E2E8F0] hover:text-white vcc-interactive cursor-pointer"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-[#CBD5E1]" />
            )}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="hidden sm:flex p-2 sm:px-2.5 sm:py-1.5 rounded-[3px] border border-white/15 hover:bg-rose-500/15 hover:border-rose-400/40 text-[#CBD5E1] hover:text-rose-200 text-xs font-medium items-center gap-1.5 vcc-interactive cursor-pointer"
            title="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Logout</span>
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-[3px] border border-white/15 hover:bg-white/10 text-white vcc-interactive cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Hamburger Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#101C3D] dark:bg-[#0D1526] px-4 py-3 space-y-2.5">
          <div className="flex items-center gap-2.5 pb-2.5 border-b border-white/10">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20 bg-white/10 flex items-center justify-center shrink-0">
              {user.profilePicture ? (
                <img src={user.profilePicture} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[11px] font-semibold text-white">
                  {getInitials(user.name)}
                </span>
              )}
            </div>
            <div className="text-xs min-w-0">
              <div className="font-semibold text-white truncate">{user.name}</div>
              <div className="text-[11px] text-[#A9B8DC] font-mono">
                {user.regNo} • {user.role === 'coordinator' ? 'Coordinator' : `Sec ${user.section}`}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => selectTab(item.id)}
                  className={`px-3 py-2 rounded-[3px] text-xs font-medium flex items-center gap-2.5 text-left vcc-interactive cursor-pointer ${
                    active
                      ? 'bg-white/10 text-white border-l-2 border-[#818CF8]'
                      : 'text-[#B6C2DC] hover:bg-white/[0.06] hover:text-white border-l-2 border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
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
            className="w-full px-3 py-2 rounded-[3px] border border-rose-400/35 text-rose-200 hover:bg-rose-500/15 text-xs font-medium flex items-center justify-center gap-1.5 vcc-interactive cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </header>
  );
}
