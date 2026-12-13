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
    <footer className="vcc-card border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-4 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Section 1: Branding */}
          <div className="md:col-span-5 space-y-2">
            <div className="flex items-center gap-3">
              <ClubLogo darkMode={darkMode} className="h-10 w-auto" />
              <div className="leading-tight">
                <div className="vcc-heading-main text-sm font-extrabold tracking-wide text-slate-900 dark:text-white uppercase">
                  VIGNAN CODING CLUB
                </div>
                <div className="text-[10px] font-semibold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase mt-0.5">
                  LEARN • CODE • GROW
                </div>
              </div>
            </div>
            <p className="vcc-text-secondary text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Empowering students to learn programming, strengthen problem-solving skills, and grow together through consistent practice and collaboration.
            </p>
          </div>

          {/* Section 2: Quick Links */}
          <div className="md:col-span-4 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Quick Links
            </div>
            <nav
              aria-label="Footer Quick Links"
              className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs"
            >
              <button
                type="button"
                onClick={() => handleQuickLink('problems')}
                className="vcc-text-primary inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                Home
              </button>
              <button
                type="button"
                onClick={() => handleQuickLink('problems')}
                className="vcc-text-primary inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Problem Hub
              </button>
              <button
                type="button"
                onClick={() => handleQuickLink('syllabus')}
                className="vcc-text-primary inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                Syllabus
              </button>
              <button
                type="button"
                onClick={() => handleQuickLink('leaderboard')}
                className="vcc-text-primary inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" />
                Leaderboard
              </button>
              <button
                type="button"
                onClick={() => handleQuickLink('events')}
                className="vcc-text-primary inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition cursor-pointer"
              >
                <CalendarDays className="w-3.5 h-3.5" />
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
                  className="vcc-text-primary inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition cursor-pointer col-span-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isAuthenticated && user?.role === 'coordinator'
                    ? 'Coordinator'
                    : 'Coordinator Login'}
                </button>
              )}
            </nav>
          </div>

          {/* Section 3: Contact Us */}
          <div className="md:col-span-3 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Contact Us
            </div>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li>
                <a
                  href="mailto:vfstrcodingclubofficial@gmail.com"
                  className="vcc-text-primary inline-flex items-start gap-2 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <span>vfstrcodingclubofficial@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+919346153165"
                  className="vcc-text-primary inline-flex items-center gap-2 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition"
                >
                  <Phone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>+91 9346153165</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Vignan+Foundation+for+Science,+Technology+and+Research,+Vadlamudi,+Guntur"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vcc-text-primary inline-flex items-start gap-2 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition leading-relaxed"
                >
                  <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <span>
                    Vignan Foundation for Science, Technology and Research (Deemed to be University), Vadlamudi, Guntur
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
          © {currentYear} Vignan Coding Club. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
