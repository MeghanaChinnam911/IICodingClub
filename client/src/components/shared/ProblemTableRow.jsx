import { ExternalLink } from 'lucide-react';
import { DifficultyText, StatusIndicator } from './StatusIndicators';

/**
 * Shared compact single-row LeetCode-inspired problem listing item.
 * Used across both Problem Hub and Syllabus practice problem tables.
 */
export default function ProblemTableRow({
  prob,
  onOpenProblem,
  showConcept = true,
}) {
  function handleOpen(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (onOpenProblem) {
      onOpenProblem(prob);
    } else if (prob?.url) {
      window.open(prob.url, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <tr
      onClick={handleOpen}
      className="vcc-row-alt vcc-row-hover group cursor-pointer border-b border-slate-100 dark:border-slate-800/80 last:border-b-0"
    >
      {/* Status Icon */}
      <td className="py-2.5 pl-4 pr-2 w-10 align-middle">
        <StatusIndicator userStatus={prob.userStatus} iconClass="w-4 h-4" />
      </td>

      {/* LeetCode Number */}
      <td className="py-2.5 px-2 w-16 align-middle">
        <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
          {prob.lcNumber}
        </span>
      </td>

      {/* Problem Title */}
      <td className="py-2.5 px-2 align-middle min-w-[160px]">
        <a
          href={prob.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOpen}
          className="text-sm font-medium text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug line-clamp-1"
        >
          {prob.title}
        </a>
        {showConcept && prob.primaryAlgorithm && (
          <div className="md:hidden text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {prob.primaryAlgorithm}
          </div>
        )}
      </td>

      {/* Related Concept / Topic */}
      {showConcept && (
        <td className="hidden md:table-cell py-2.5 px-3 align-middle max-w-[230px]">
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
            {prob.primaryAlgorithm || prob.moduleName || '—'}
          </span>
        </td>
      )}

      {/* Difficulty (plain coloured text only) */}
      <td className="py-2.5 px-2 w-20 align-middle text-xs">
        <DifficultyText difficulty={prob.difficulty} />
      </td>

      {/* Action Link */}
      <td className="py-2.5 pl-2 pr-4 align-middle text-right whitespace-nowrap">
        <a
          href={prob.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOpen}
          aria-label={`Open ${prob.title} on LeetCode`}
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline transition-colors"
        >
          <span className="hidden sm:inline">Open on LeetCode</span>
          <span className="sm:hidden">Open</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      </td>
    </tr>
  );
}
