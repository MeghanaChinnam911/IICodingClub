import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Download,
  Filter,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { API_BASE, apiRequest, getStoredToken } from '../utils/api';

const BATCH_SECTIONS = {
  1: [1, 2, 4, 8, 14, 15, 17],
  2: [3, 6, 7, 11, 18],
  3: [5, 9, 10, 12, 13, 16],
};

const ALL_SECTIONS = Array.from({ length: 18 }, (_, i) => i + 1);

const INITIAL_FILTERS = {
  startDate: '',
  endDate: '',
  batch: 'all',
  section: 'all',
  role: 'student',
  problemStatus: 'all',
  submissionStatus: 'all',
};

function buildQueryString(filters, extra = {}) {
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries({ ...filters, ...extra })) {
    if (key === 'role') {
      params.set('role', 'student');
      continue;
    }
    if (val !== undefined && val !== null && String(val).trim() !== '' && val !== 'all') {
      params.set(key, String(val).trim());
    }
  }
  return params.toString();
}

export default function CoordinatorReportsPanel({ refreshKey = 0 }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [reportSummary, setReportSummary] = useState(null);
  const [generatedOnce, setGeneratedOnce] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloadingFormat, setDownloadingFormat] = useState(null);
  const [error, setError] = useState('');

  const availableSections = useMemo(() => {
    if (filters.batch === 'all') return ALL_SECTIONS;
    return BATCH_SECTIONS[Number(filters.batch)] || ALL_SECTIONS;
  }, [filters.batch]);

  const fetchReportSummary = useCallback(async (activeFilters, markGenerated = false) => {
    setLoading(true);
    setError('');
    try {
      const qs = buildQueryString(activeFilters);
      const data = await apiRequest(`/admin/reports${qs ? `?${qs}` : ''}`);
      setReportSummary({
        matchingCount: data.matchingCount ?? 0,
        totalStudents: data.totalMembers ?? 0,
        filterSummary: data.filterSummary || 'All Registered Students',
      });
      if (markGenerated) {
        setGeneratedOnce(true);
      }
    } catch (err) {
      setError(err.message || 'Unable to generate report.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReportSummary(filters, false);
  }, [fetchReportSummary, refreshKey]);

  function updateFilter(key, value) {
    setFilters((prev) => {
      if (key === 'batch') {
        const allowed = value === 'all' ? ALL_SECTIONS : BATCH_SECTIONS[Number(value)] || ALL_SECTIONS;
        const nextSection =
          prev.section !== 'all' && !allowed.includes(Number(prev.section))
            ? 'all'
            : prev.section;
        return { ...prev, batch: value, section: nextSection };
      }
      return { ...prev, [key]: value };
    });
  }

  function handleGenerate(e) {
    e.preventDefault();
    fetchReportSummary(filters, true);
  }

  function handleReset() {
    setFilters(INITIAL_FILTERS);
    setGeneratedOnce(false);
    fetchReportSummary(INITIAL_FILTERS, false);
  }

  async function handleDownload(format) {
    setDownloadingFormat(format);
    setError('');
    try {
      const token = getStoredToken();
      const qs = buildQueryString(filters, { format });
      const res = await fetch(`${API_BASE}/admin/reports/download?${qs}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload.error || `Failed to download ${format.toUpperCase()} report.`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get('content-disposition') || '';
      const nameMatch = disposition.match(/filename="?([^"]+)"?/i);
      const filename =
        nameMatch?.[1] ||
        `vcc-student-report-${new Date().toISOString().slice(0, 10)}.${format}`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || `Download failed (${format.toUpperCase()}).`);
    } finally {
      setDownloadingFormat(null);
    }
  }

  return (
    <section className="vcc-card bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="vcc-heading-section text-base sm:text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-white">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Reports &amp; Downloads
          </h3>
          <p className="vcc-text-secondary text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Filter student records and export formatted Excel (.xlsx), CSV (.csv), or PDF (.pdf) reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={downloadingFormat !== null || loading}
            onClick={() => handleDownload('xlsx')}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {downloadingFormat === 'xlsx' ? 'Exporting...' : 'Excel (.xlsx)'}
          </button>
          <button
            type="button"
            disabled={downloadingFormat !== null || loading}
            onClick={() => handleDownload('csv')}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {downloadingFormat === 'csv' ? 'Exporting...' : 'CSV (.csv)'}
          </button>
          <button
            type="button"
            disabled={downloadingFormat !== null || loading}
            onClick={() => handleDownload('pdf')}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            {downloadingFormat === 'pdf' ? 'Exporting...' : 'PDF (.pdf)'}
          </button>
        </div>
      </div>

      {/* 7 Required Filters */}
      <form
        onSubmit={handleGenerate}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label
              htmlFor="report-start-date"
              className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              Start Date
            </label>
            <input
              id="report-start-date"
              type="date"
              value={filters.startDate}
              onChange={(e) => updateFilter('startDate', e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="report-end-date"
              className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              End Date
            </label>
            <input
              id="report-end-date"
              type="date"
              value={filters.endDate}
              onChange={(e) => updateFilter('endDate', e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="report-batch"
              className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              Batch
            </label>
            <select
              id="report-batch"
              value={filters.batch}
              onChange={(e) => updateFilter('batch', e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="all">All Batches</option>
              <option value="1">Batch 1 (B1)</option>
              <option value="2">Batch 2 (B2)</option>
              <option value="3">Batch 3 (B3)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="report-section"
              className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              Section
            </label>
            <select
              id="report-section"
              value={filters.section}
              onChange={(e) => updateFilter('section', e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="all">All Sections</option>
              {availableSections.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="report-role"
              className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              Member Role
            </label>
            <select
              id="report-role"
              value="student"
              disabled
              aria-readonly="true"
              className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 cursor-not-allowed"
            >
              <option value="student">Students Only</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="report-problem-status"
              className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              Problem Solving Status
            </label>
            <select
              id="report-problem-status"
              value={filters.problemStatus}
              onChange={(e) => updateFilter('problemStatus', e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="all">All Progress</option>
              <option value="not_started_only">Not Started</option>
              <option value="in_progress">In Progress</option>
              <option value="completed_all">Completed</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="report-submission-status"
              className="block font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              Submission / Sync Status
            </label>
            <select
              id="report-submission-status"
              value={filters.submissionStatus}
              onChange={(e) => updateFilter('submissionStatus', e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="all">All Statuses</option>
              <option value="connected_ok">Connected / Synced</option>
              <option value="unlinked">Not Connected</option>
              <option value="unavailable">Sync Unavailable</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span>
              Matching Student Records:{' '}
              <strong className="text-slate-900 dark:text-white">
                {reportSummary
                  ? `${reportSummary.matchingCount} of ${reportSummary.totalStudents}`
                  : '...'}
              </strong>
            </span>
            {generatedOnce && reportSummary && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Report ready ({reportSummary.matchingCount} records)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              {loading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Filter className="w-3.5 h-3.5" />
              )}
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="px-3.5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium">
          {error}
        </div>
      )}
    </section>
  );
}
