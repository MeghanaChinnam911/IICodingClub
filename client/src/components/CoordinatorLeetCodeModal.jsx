import { useEffect, useState } from 'react';
import { ShieldCheck, Link2, X } from 'lucide-react';

export default function CoordinatorLeetCodeModal({ user, onSaveUsername, onDismiss }) {
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !saving) {
        onDismiss();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saving, onDismiss]);

  async function handleSubmit(e) {
    e.preventDefault();
    const cleaned = username.trim();
    if (!cleaned) {
      setError('Please enter your public LeetCode username.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSaveUsername(cleaned);
    } catch (err) {
      setError(err.message || 'Unable to verify and connect this LeetCode username.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coordinator-lc-prompt-title"
    >
      <div className="vcc-card w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="coordinator-lc-prompt-title"
                className="vcc-heading-main text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight"
              >
                Connect Coordinator LeetCode Username
              </h2>
              <p className="vcc-text-secondary text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Signed in as {user?.name || 'Coordinator'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            disabled={saving}
            aria-label="Close LeetCode setup prompt"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="vcc-text-primary text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Enter your public LeetCode username to automatically track and sync your own 100-problem DSA progress. Your progress stays completely separate from student analytics, and no LeetCode password or Chrome extension is required.
        </p>

        {error && (
          <div className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="coordinator-leetcode-username-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Public LeetCode Username
            </label>
            <div className="relative">
              <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="coordinator-leetcode-username-input"
                type="text"
                autoFocus
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                pattern="[A-Za-z0-9_\-]{1,30}"
                title="Public LeetCode username (letters, numbers, _ or -)"
                placeholder="e.g. coordinator_dsa"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onDismiss}
              disabled={saving}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            >
              Skip for Now
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold transition cursor-pointer"
            >
              {saving ? 'Validating & Syncing...' : 'Save & Sync LeetCode'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
