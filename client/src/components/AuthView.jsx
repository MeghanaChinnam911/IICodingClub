import { useState } from 'react';
import {
  ArrowRight,
  Sun,
  Moon,
  Eye,
  EyeOff,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import ClubLogo from './ClubLogo';

const ALL_SECTIONS = Array.from({ length: 18 }, (_, i) => i + 1);

export default function AuthView({ onAuthSuccess, darkMode, toggleDarkMode }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [regNo, setRegNo] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [section, setSection] = useState(1);
  const [leetcodeUsername, setLeetcodeUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentYear = new Date().getFullYear();

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setShowPassword(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body =
        mode === 'login'
          ? { identifier, password }
          : {
              regNo: regNo.trim().toUpperCase(),
              name,
              email,
              section: Number(section),
              leetcodeUsername: leetcodeUsername.trim() || undefined,
              password,
            };
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen vcc-main-bg grid lg:grid-cols-12">
      {/* Left Branding Panel — Deep Navy with subtle technical grid */}
      <aside className="vcc-auth-grid relative lg:col-span-5 text-white flex flex-col justify-between px-6 py-7 sm:px-10 sm:py-10 lg:px-12 lg:py-12 border-b lg:border-b-0 lg:border-r border-[#1D2E59]">
        {/* Brand Identity */}
        <div className="flex items-center gap-3.5">
          <ClubLogo darkMode={true} className="h-11 sm:h-12 w-auto" />
          <div className="leading-tight">
            <div className="font-bold text-sm sm:text-base tracking-wide text-white uppercase">
              Vignan Coding Club
            </div>
            <div className="text-[11px] font-medium tracking-[0.18em] text-[#A9B8DC] uppercase mt-0.5">
              Learn • Code • Grow
            </div>
          </div>
        </div>

        {/* Minimal Center Heading & Key Curriculum Metrics */}
        <div className="mt-8 lg:mt-0 space-y-6 max-w-md">
          <h1 className="text-2xl sm:text-[28px] lg:text-[32px] font-semibold tracking-tight leading-[1.2] text-white">
            Structured DSA Practice for Vignan Students.
          </h1>

          <div className="flex items-center gap-8 pt-5 border-t border-white/15">
            <div>
              <div className="font-mono text-2xl sm:text-[28px] font-semibold text-white tabular-nums leading-none">
                10
              </div>
              <div className="text-xs text-[#A9B8DC] mt-1.5">
                DSA Topics
              </div>
            </div>

            <div className="h-9 w-px bg-white/15" aria-hidden="true" />

            <div>
              <div className="font-mono text-2xl sm:text-[28px] font-semibold text-white tabular-nums leading-none">
                100
              </div>
              <div className="text-xs text-[#A9B8DC] mt-1.5">
                Curated Problems
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Structural Footer Line (Desktop) */}
        <div className="hidden lg:flex items-center justify-between text-xs text-[#8FA1C9] pt-8">
          <span>Vignan Foundation for Science, Technology &amp; Research</span>
        </div>
      </aside>

      {/* Right Authentication Panel — Clean & Distraction-Free */}
      <main className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-[#111827] px-6 py-6 sm:px-10 lg:px-14">
        {/* Top Utility Row: Theme Toggle */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2 rounded-[3px] border border-[#D8DEE8] dark:border-[#293548] bg-white dark:bg-[#182235] hover:bg-[#F7F8FC] dark:hover:bg-[#1E2A40] text-[#101C3D] dark:text-[#F1F5F9] vcc-interactive cursor-pointer"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-[#101C3D]" />
            )}
          </button>
        </div>

        {/* Centered Form Area */}
        <div className="w-full max-w-[420px] mx-auto my-8 lg:my-auto space-y-6 vcc-fade-in">
          {/* Underline Text Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="flex items-center gap-6 border-b border-[#D8DEE8] dark:border-[#293548]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`relative pb-2.5 text-sm font-medium transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'text-[#101C3D] dark:text-[#F1F5F9] font-semibold'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#101C3D] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Sign In
              <span
                className={`absolute left-0 right-0 -bottom-px h-[2px] bg-[#4F46E5] dark:bg-[#818CF8] transition-transform duration-200 origin-left ${
                  mode === 'login' ? 'scale-x-100' : 'scale-x-0'
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`relative pb-2.5 text-sm font-medium transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'text-[#101C3D] dark:text-[#F1F5F9] font-semibold'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#101C3D] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Student Register
              <span
                className={`absolute left-0 right-0 -bottom-px h-[2px] bg-[#4F46E5] dark:bg-[#818CF8] transition-transform duration-200 origin-left ${
                  mode === 'register' ? 'scale-x-100' : 'scale-x-0'
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <h2 className="vcc-heading-main text-2xl font-semibold tracking-tight">
              {mode === 'login' ? 'Welcome back.' : 'Create student account.'}
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
              {mode === 'login'
                ? 'Sign in with your registration number or email.'
                : 'Register using your Vignan registration details.'}
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-[3px] border border-rose-300 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium vcc-fade-in"
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'login' ? (
              <div>
                <label
                  htmlFor="auth-identifier"
                  className="block text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] mb-1.5"
                >
                  Registration No or Email
                </label>
                <input
                  id="auth-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="vcc-input w-full px-3 py-2 text-sm"
                />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="auth-regno"
                      className="block text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] mb-1.5"
                    >
                      Registration No
                    </label>
                    <input
                      id="auth-regno"
                      name="regNo"
                      type="text"
                      required
                      value={regNo}
                      onChange={(e) => setRegNo(e.target.value.toUpperCase())}
                      pattern="251FA04[A-Za-z0-9]{3}"
                      maxLength={10}
                      title="Format: 251FA04XXX"
                      className="vcc-input w-full px-3 py-2 text-sm font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-section"
                      className="block text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] mb-1.5"
                    >
                      Section
                    </label>
                    <select
                      id="auth-section"
                      name="section"
                      value={section}
                      onChange={(e) => setSection(Number(e.target.value))}
                      className="vcc-input w-full px-3 py-2 text-sm"
                    >
                      {ALL_SECTIONS.map((s) => (
                        <option key={s} value={s}>
                          Section {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] mb-1.5"
                  >
                    Student Name
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="vcc-input w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="vcc-input w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-leetcode"
                    className="block text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] mb-1.5"
                  >
                    LeetCode Username{' '}
                    <span className="font-normal text-[#64748B] dark:text-[#94A3B8]">
                      (Optional)
                    </span>
                  </label>
                  <input
                    id="auth-leetcode"
                    name="leetcodeUsername"
                    type="text"
                    value={leetcodeUsername}
                    onChange={(e) => setLeetcodeUsername(e.target.value)}
                    pattern="[A-Za-z0-9_\-]{1,30}"
                    title="Public LeetCode username (letters, numbers, _ or -)"
                    className="vcc-input w-full px-3 py-2 text-sm font-mono"
                  />
                  <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-1">
                    Used for automatic progress synchronization. No LeetCode password required.
                  </p>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[#101C3D] dark:text-[#E2E8F0] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="vcc-input w-full pl-3 pr-10 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] dark:text-[#94A3B8] hover:text-[#101C3D] dark:hover:text-[#F1F5F9] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {mode === 'register' && (
                <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Minimum 8 characters.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-[3px] bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] disabled:opacity-60 text-white font-medium text-sm flex items-center justify-center gap-2 vcc-interactive cursor-pointer mt-2"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* Minimal Essential Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#E5EAF2] dark:border-[#1F2B42] text-xs text-[#64748B] dark:text-[#94A3B8]">
          <span>© {currentYear} Vignan Coding Club</span>
          <a
            href="mailto:vfstrcodingclubofficial@gmail.com"
            className="hover:text-[#4F46E5] dark:hover:text-[#818CF8] transition-colors"
          >
            vfstrcodingclubofficial@gmail.com
          </a>
        </footer>
      </main>
    </div>
  );
}
