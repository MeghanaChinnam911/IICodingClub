import { CheckCircle2, Circle, Clock, AlertTriangle } from 'lucide-react';
import { getStatusMeta } from '../../utils/problemStatus';

export const DIFFICULTY_TEXT_CLASSES = {
  Easy: 'text-emerald-600 dark:text-emerald-400',
  Medium: 'text-amber-600 dark:text-amber-400',
  Hard: 'text-rose-600 dark:text-rose-400',
};

export const STATUS_TEXT_CLASSES = {
  solved: 'text-emerald-600 dark:text-emerald-400',
  review: 'text-orange-600 dark:text-orange-400',
  sync_unavailable: 'text-amber-600 dark:text-amber-400',
  not_started: 'text-slate-400 dark:text-slate-500',
};

export function DifficultyText({ difficulty, className = '' }) {
  const colorClass =
    DIFFICULTY_TEXT_CLASSES[difficulty] || 'text-slate-500 dark:text-slate-400';
  return (
    <span className={`font-medium whitespace-nowrap ${colorClass} ${className}`}>
      {difficulty}
    </span>
  );
}

export function StatusIcon({ statusKey, className = 'w-4 h-4' }) {
  if (statusKey === 'solved') {
    return (
      <CheckCircle2
        className={`${className} text-emerald-600 dark:text-emerald-400 shrink-0`}
        aria-hidden="true"
      />
    );
  }
  if (statusKey === 'review') {
    return (
      <Clock
        className={`${className} text-orange-600 dark:text-orange-400 shrink-0`}
        aria-hidden="true"
      />
    );
  }
  if (statusKey === 'sync_unavailable') {
    return (
      <AlertTriangle
        className={`${className} text-amber-600 dark:text-amber-400 shrink-0`}
        aria-hidden="true"
      />
    );
  }
  return (
    <Circle
      className={`${className} text-slate-300 dark:text-slate-600 shrink-0`}
      aria-hidden="true"
    />
  );
}

export function StatusIndicator({ userStatus, showLabel = false, iconClass = 'w-4 h-4' }) {
  const meta = getStatusMeta(userStatus);
  const textColor = STATUS_TEXT_CLASSES[meta.key] || STATUS_TEXT_CLASSES.not_started;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap ${textColor}`}
      title={meta.label}
      aria-label={meta.label}
    >
      <StatusIcon statusKey={meta.key} className={iconClass} />
      {showLabel && (
        <span className="text-xs font-medium">{meta.label}</span>
      )}
    </span>
  );
}
