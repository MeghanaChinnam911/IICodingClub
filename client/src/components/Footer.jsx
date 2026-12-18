import { ShieldCheck, BookOpen, Compass, Trophy, CalendarDays, Home, Mail, Phone, MapPin } from 'lucide-react';
import ClubLogo from './ClubLogo';

export default function Footer({
  darkMode,
  isAuthenticated = false,
  user = null,
  onNavigate,
  onSelectSignIn,
}) {
  const currentYear = new Date().getFullYear();

  function handleQuickLink(targetTab) {
    if (isAuthenticated && onNavigate) {
      onNavigate(targetTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (onSelectSignIn) {
      onSelectSignIn();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="vcc-card border-t border-[#D8DEE8] dark:border-[#293548] bg-white dark:bg-[#111827] mt-6 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Section 1: Branding */}
          <div className="md:col-span-5 space-y-2">
            <div className="flex items-center gap-3">
              <ClubLogo darkMode={darkMode} className="h-9 w-auto" />
              <div className="leading-tight">
                <div className="vcc-heading-main text-xs sm:text-[13px] font-bold tracking-wide uppercase">
                  Vignan Coding Club
                </div>
                <div className="text-[10px] font-medium tracking-[0.16em] text-[#4F46E5] dark:text-[#818CF8] uppercase mt-0.5">
                  Learn • Code • Grow
                </div>
              </div>
            </div>
            <p className="vcc-text-secondary text-xs leading-relaxed max-w-md">
              Empowering students to learn programming, strengthen problem-solving skills, and grow together through consistent practice and collaboration.
            </p>
          </div>

          {/* Section 2: Quick Links */}
          <div className="md:col-span-4 space-y-2">
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
              Quick Links
            </div>
            <nav
              aria-label="Footer Quick Links"
              className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs"
            >
              <button
                type="button"
                onClick={() => handleQuickLink('problems')}
                className="inline-flex items-center gap-1.5 text-[#101C3D] dark:text-[#CBD5E1] hover:text-[#4F46E5] dark:hover:text-[#818CF8] font-medium transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 opacity-75" />
                Home
              </button>
              <button
                type="button"
                onClick={() => handleQuickLink('problems')}
                className="inline-flex items-center gap-1.5 text-[#101C3D] dark:text-[#CBD5E1] hover:text-[#4F46E5] dark:hover:text-[#818CF8] font-medium transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 opacity-75" />
                Problem Hub
              </button>
              <button
                type="button"
                onClick={() => handleQuickLink('syllabus')}
                className="inline-flex items-center gap-1.5 text-[#101C3D] dark:text-[#CBD5E1] hover:text-[#4F46E5] dark:hover:text-[#818CF8] font-medium transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 opacity-75" />
                Syllabus
              </button>
              <button
                type="button"
                onClick={() => handleQuickLink('leaderboard')}
                className="inline-flex items-center gap-1.5 text-[#101C3D] dark:text-[#CBD5E1] hover:text-[#4F46E5] dark:hover:text-[#818CF8] font-medium transition-colors cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5 opacity-75" />
                Leaderboard
              </button>
              <button
                type="button"
                onClick={() => handleQuickLink('events')}
                className="inline-flex items-center gap-1.5 text-[#101C3D] dark:text-[#CBD5E1] hover:text-[#4F46E5] dark:hover:text-[#818CF8] font-medium transition-colors cursor-pointer"
              >
                <CalendarDays className="w-3.5 h-3.5 opacity-75" />
                Events
              </button>
              {(!isAuthenticated || user?.role === 'coordinator') && (
                <button
                  type="button"
                  onClick={() =>
                    handleQuickLink(
                      isAuthenticated && user?.role === 'coordinator' ? 'admin' : 'problems'
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-[#101C3D] dark:text-[#CBD5E1] hover:text-[#4F46E5] dark:hover:text-[#818CF8] font-medium transition-colors cursor-pointer col-span-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5 opacity-75" />
                  {isAuthenticated && user?.role === 'coordinator'
                    ? 'Coordinator'
                    : 'Coordinator Login'}
                </button>
              )}
            </nav>
          </div>

          {/* Section 3: Contact Us */}
          <div className="md:col-span-3 space-y-2">
            <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
              Contact
            </div>
            <ul className="space-y-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <li>
                <a
                  href="mailto:vfstrcodingclubofficial@gmail.com"
                  className="inline-flex items-start gap-2 hover:text-[#4F46E5] dark:hover:text-[#818CF8] transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8] shrink-0 mt-0.5" />
                  <span>vfstrcodingclubofficial@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+919346153165"
                  className="inline-flex items-center gap-2 hover:text-[#4F46E5] dark:hover:text-[#818CF8] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8] shrink-0" />
                  <span>+91 9346153165</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Vignan+Foundation+for+Science,+Technology+and+Research,+Vadlamudi,+Guntur"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2 hover:text-[#4F46E5] dark:hover:text-[#818CF8] transition-colors leading-relaxed"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8] shrink-0 mt-0.5" />
                  <span>
                    VFSTR (Deemed to be University), Vadlamudi, Guntur
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#E5EAF2] dark:border-[#293548] text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
          © {currentYear} Vignan Coding Club. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
