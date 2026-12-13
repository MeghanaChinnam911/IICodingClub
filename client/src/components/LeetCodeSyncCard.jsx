import { useEffect, useState } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Link2,
  Clock,
  Circle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  UserCheck,
} from 'lucide-react';
import { getStatusMeta } from '../utils/problemStatus';

function formatSyncTime(isoOrDate) {
  if (!isoOrDate) return 'Never';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return 'Never';
  return d.toLocaleString();
}

function MiniStatusIcon({ statusKey }) {
  if (statusKey === 'solved') return <CheckCircle2 className="w-3 h-3" />;
  if (statusKey === 'review') return <Clock className="w-3 h-3" />;
  if (statusKey === 'sync_unavailable') return <AlertTriangle className="w-3 h-3" />;
  return <Circle className="w-3 h-3" />;
}

export default function LeetCodeSyncCard({
  user,
  summary,
  problems = [],
  syncing,
  syncFeedback,
  onSaveUsername,
  onSyncNow,
  onOpenProblem,
  onOpenProfile,
  showPersonalProgress = false,
}) {
  const [usernameInput, setUsernameInput] = useState(user?.leetcodeUsername || '');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [showPersonalList, setShowPersonalList] = useState(false);

  useEffect(() => {
    setUsernameInput(user?.leetcodeUsername || '');
  }, [user?.leetcodeUsername]);

  const syncInfo = user?.leetcodeSync || {};
  const hasLinkedUsername = Boolean(user?.leetcodeUsername);
  const isUnavailable = hasLinkedUsername && syncInfo.status === 'unavailable';
  const isCoordinator = user?.role === 'coordinator';

  const displayName = user?.name || (isCoordinator ? 'Program Coordinator' : 'Student');

  return (
    <div className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="vcc-heading-section text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Welcome, {displayName}
          </h3>
          {isCoordinator && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              Coordinator
            </span>
          )}
          {hasLinkedUsername ? (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                isUnavailable
                  ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
              }`}
            >
              {isUnavailable ? (
                <>
                  <AlertTriangle className="w-3 h-3" /> LeetCode Busy (@{user.leetcodeUsername})
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3 h-3" /> LeetCode: @{user.leetcodeUsername}
                </>
              )}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800">
              <Link2 className="w-3 h-3" /> Link LeetCode Username
            </span>
          )}
        </div>
        <p className="vcc-text-secondary text-xs text-slate-600 dark:text-slate-400">
          {hasLinkedUsername
            ? isUnavailable
              ? 'LeetCode is temporarily busy. Your previously verified solved progress remains safely saved.'
              : 'Open any curriculum problem to solve it on LeetCode — verified Accepted submissions update your progress automatically.'
            : isCoordinator
            ? 'Add your LeetCode username in your Profile to track your personal curriculum problem progress.'
            : 'Add your LeetCode username in your Profile to automatically track your solved curriculum problems.'}
        </p>
      </div>

      {onOpenProfile && (
        <button
          type="button"
          onClick={onOpenProfile}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 self-start sm:self-center ${
            hasLinkedUsername
              ? 'border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {hasLinkedUsername ? 'Edit Profile' : 'Add in Profile'}
        </button>
      )}
    </div>
  );
}
