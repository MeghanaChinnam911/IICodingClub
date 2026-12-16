import express from 'express';
import User from '../models/User.js';
import Problem from '../models/Problem.js';
import { ALL_SECTIONS, BATCH_CONFIG, getBatchForSection } from '../config/batchConfig.js';
import { MODULES } from '../data/problems.js';
import { BEGINNER_TOPICS } from '../data/beginnerCurriculum.js';
import { requireAuth, requireCoordinator } from '../middleware/auth.js';
import { assignLeetCodeUsernameAndSync } from '../services/leetcodeService.js';
import { computeProgressSummary } from '../utils/progressSummary.js';
import {
  generateCsvBuffer,
  generateXlsxBuffer,
  generatePdfBuffer,
} from '../utils/reportExport.js';

const router = express.Router();

router.use(requireAuth, requireCoordinator);

router.get('/overview', async (_req, res) => {
  try {
    const [students, problems] = await Promise.all([
      User.find({ role: 'student' }).select('-passwordHash').lean(),
      Problem.find({}).lean(),
    ]);

    const beginnerProblems = problems.filter((p) => p.curriculum === 'beginner');
    const advancedProblems = problems.filter((p) => p.curriculum !== 'beginner');
    const totalProblems = problems.length;

    const advModTotals = new Map();
    for (const p of advancedProblems) {
      advModTotals.set(p.module, (advModTotals.get(p.module) || 0) + 1);
    }
    const advModSolvedCounts = new Map();

    const begTopicTotals = new Map();
    for (const p of beginnerProblems) {
      begTopicTotals.set(p.module, (begTopicTotals.get(p.module) || 0) + 1);
    }
    const begTopicSolvedCounts = new Map();

    const sectionStats = new Map();
    for (const sec of ALL_SECTIONS) {
      const batch = getBatchForSection(sec);
      sectionStats.set(sec, {
        section: sec,
        batch,
        registeredCount: 0,
        totalSolved: 0,
        totalReview: 0,
      });
    }

    const batchStats = {
      1: { ...BATCH_CONFIG[1], registeredCount: 0, totalSolved: 0 },
      2: { ...BATCH_CONFIG[2], registeredCount: 0, totalSolved: 0 },
      3: { ...BATCH_CONFIG[3], registeredCount: 0, totalSolved: 0 },
    };

    let grandSolved = 0;
    const studentSummaries = new Map();

    for (const st of students) {
      const summary = computeProgressSummary(problems, st.progress, st.leetcodeSync);
      studentSummaries.set(String(st._id), summary);

      const solved = summary.solvedCount;
      const review = summary.reviewCount;
      grandSolved += solved;

      for (const m of summary.advanced?.modules || []) {
        advModSolvedCounts.set(m.module, (advModSolvedCounts.get(m.module) || 0) + m.solved);
      }
      for (const t of summary.beginner?.topics || []) {
        begTopicSolvedCounts.set(t.topic, (begTopicSolvedCounts.get(t.topic) || 0) + t.solved);
      }

      const secEntry = sectionStats.get(st.section);
      if (secEntry) {
        secEntry.registeredCount += 1;
        secEntry.totalSolved += solved;
        secEntry.totalReview += review;
      }
      if (batchStats[st.batch]) {
        batchStats[st.batch].registeredCount += 1;
        batchStats[st.batch].totalSolved += solved;
      }
    }

    const batches = Object.values(batchStats).map((b) => ({
      batch: b.batch,
      name: b.name,
      sections: b.sections,
      targetCapacity: b.totalTargetStudents,
      registeredCount: b.registeredCount,
      completionRate:
        b.registeredCount && totalProblems
          ? Number(((b.totalSolved / (b.registeredCount * totalProblems)) * 100).toFixed(1))
          : 0,
    }));

    const sections = Array.from(sectionStats.values()).map((s) => ({
      ...s,
      completionRate:
        s.registeredCount && totalProblems
          ? Number(((s.totalSolved / (s.registeredCount * totalProblems)) * 100).toFixed(1))
          : 0,
    }));

    const beginnerTopicCompletion = BEGINNER_TOPICS.map((t) => {
      const countInTopic = begTopicTotals.get(t.id) || 0;
      const denom = students.length * countInTopic;
      const solved = begTopicSolvedCounts.get(t.id) || 0;
      return {
        topic: t.id,
        name: t.name,
        shortName: t.shortName,
        problemCount: countInTopic,
        avgCompletionRate: denom ? Number(((solved / denom) * 100).toFixed(1)) : 0,
      };
    });

    const moduleCompletion = MODULES.map((m) => {
      const countInMod = advModTotals.get(m.id) || 0;
      const denom = students.length * countInMod;
      const solved = advModSolvedCounts.get(m.id) || 0;
      return {
        module: m.id,
        name: m.name,
        shortName: m.shortName,
        problemCount: countInMod,
        avgCompletionRate: denom ? Number(((solved / denom) * 100).toFixed(1)) : 0,
      };
    });

    const studentDirectory = students
      .map((s) => {
        const summary = studentSummaries.get(String(s._id));
        const solved = summary?.solvedCount ?? 0;
        const review = summary?.reviewCount ?? 0;
        const notStarted = summary?.notStartedCount ?? Math.max(0, totalProblems - solved - review);
        return {
          id: s._id,
          regNo: s.regNo,
          name: s.name,
          email: s.email,
          section: s.section,
          batch: s.batch,
          leetcodeUsername: s.leetcodeUsername || null,
          leetcodeSync: s.leetcodeSync || {
            status: s.leetcodeUsername ? 'ok' : 'unlinked',
            lastSyncedAt: null,
            lastError: null,
            lastCheckedCount: 0,
            partialHistory: false,
          },
          solved,
          review,
          notStarted,
          completionPct: summary?.overallPercentage ?? 0,
          beginnerSolved: summary?.beginner?.solvedCount ?? 0,
          beginnerTotal: summary?.beginner?.totalProblems ?? beginnerProblems.length,
          advancedSolved: summary?.advanced?.solvedCount ?? 0,
          advancedTotal: summary?.advanced?.totalProblems ?? advancedProblems.length,
        };
      })
      .sort((a, b) => b.solved - a.solved || a.regNo.localeCompare(b.regNo));

    res.json({
      totals: {
        programCapacity: 325,
        registeredStudents: students.length,
        totalProblems,
        beginnerProblems: beginnerProblems.length,
        advancedProblems: advancedProblems.length,
        overallCompletionRate:
          students.length && totalProblems
            ? Number(((grandSolved / (students.length * totalProblems)) * 100).toFixed(1))
            : 0,
      },
      batches,
      sections,
      beginnerTopicCompletion,
      moduleCompletion,
      studentDirectory,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load coordinator overview' });
  }
});

router.patch('/students/:studentId/leetcode', async (req, res) => {
  try {
    const target = await User.findById(req.params.studentId);
    if (!target || target.role !== 'student') {
      return res.status(404).json({ error: 'Student account not found.' });
    }

    const assignRes = await assignLeetCodeUsernameAndSync({
      targetUserId: target._id,
      newRawUsername: req.body?.leetcodeUsername,
      actorUser: req.user,
      allowUnlink: false,
      duplicateErrorMessage:
        'This LeetCode username is already associated with another member. Please enter a different username.',
    });

    if (!assignRes.ok) {
      return res.status(assignRes.status || 400).json({ error: assignRes.error });
    }

    const updated = assignRes.user;
    const summary = assignRes.syncResult?.summary;
    const totalProblems = summary?.totalProblems ?? (await Problem.countDocuments());
    const solved =
      summary?.solvedCount ??
      (updated.progress || []).filter((p) => p.status === 'solved').length;
    const review =
      summary?.reviewCount ??
      (updated.progress || []).filter((p) => p.status === 'review').length;

    return res.json({
      ok: true,
      previousUsername: assignRes.previousUsername,
      usernameChanged: assignRes.usernameChanged,
      syncResult: assignRes.syncResult,
      student: {
        id: updated._id,
        regNo: updated.regNo,
        name: updated.name,
        email: updated.email,
        section: updated.section,
        batch: updated.batch,
        leetcodeUsername: updated.leetcodeUsername,
        leetcodeSync: updated.leetcodeSync,
        solved,
        review,
        notStarted: Math.max(0, totalProblems - solved - review),
        completionPct: totalProblems ? Math.round((solved / totalProblems) * 100) : 0,
        beginnerSolved: summary?.beginner?.solvedCount ?? 0,
        beginnerTotal: summary?.beginner?.totalProblems ?? 50,
        advancedSolved: summary?.advanced?.solvedCount ?? 0,
        advancedTotal: summary?.advanced?.totalProblems ?? 104,
      },
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        error:
          'This LeetCode username is already associated with another member. Please enter a different username.',
      });
    }
    return res.status(500).json({
      error: err.message || 'Failed to update student LeetCode username.',
    });
  }
});

function formatIsoDate(d) {
  if (!d) return '—';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toISOString().slice(0, 10);
}

function getSubmissionStatusLabel(user) {
  if (!user.leetcodeUsername) return 'Not Connected';
  if (user.leetcodeSync?.status === 'unavailable') return 'Sync Unavailable';
  if ((user.progress || []).some((p) => p.status === 'solved')) return 'Verified Solved';
  if ((user.progress || []).some((p) => p.status === 'review')) return 'In Review';
  return 'Connected / Ready';
}

function buildFilteredReportData(users, problems, queryParams = {}) {
  const {
    startDate = '',
    endDate = '',
    batch = 'all',
    section = 'all',
    problemStatus = 'all',
    submissionStatus = 'all',
  } = queryParams;

  const totalProblems = problems.length;
  const startMs = startDate ? new Date(`${startDate}T00:00:00.000Z`).getTime() : null;
  const endMs = endDate ? new Date(`${endDate}T23:59:59.999Z`).getTime() : null;

  const records = [];

  for (const u of users) {
    // Exclude coordinator records completely from all reports
    if (u.role !== 'student') continue;
    if (batch !== 'all' && Number(u.batch) !== Number(batch)) continue;
    if (section !== 'all' && Number(u.section) !== Number(section)) continue;

    if (startMs && !Number.isNaN(startMs)) {
      const createdMs = u.createdAt ? new Date(u.createdAt).getTime() : NaN;
      if (Number.isNaN(createdMs) || createdMs < startMs) continue;
    }
    if (endMs && !Number.isNaN(endMs)) {
      const createdMs = u.createdAt ? new Date(u.createdAt).getTime() : NaN;
      if (Number.isNaN(createdMs) || createdMs > endMs) continue;
    }

    const summary = computeProgressSummary(problems, u.progress, u.leetcodeSync);
    const solvedCount = summary.solvedCount;
    const reviewCount = summary.reviewCount;
    const notStartedCount = summary.notStartedCount;
    const completionPct = summary.overallPercentage;

    if (problemStatus === 'solved_any' && solvedCount === 0) continue;
    if (problemStatus === 'has_review' && reviewCount === 0) continue;
    if (problemStatus === 'not_started_only' && (solvedCount > 0 || reviewCount > 0)) continue;
    if (
      problemStatus === 'in_progress' &&
      ((solvedCount === 0 && reviewCount === 0) ||
        (totalProblems > 0 && solvedCount >= totalProblems))
    ) {
      continue;
    }
    if (problemStatus === 'completed_all' && (!totalProblems || solvedCount < totalProblems)) continue;

    const syncStatus = u.leetcodeUsername ? u.leetcodeSync?.status || 'ok' : 'unlinked';
    if (submissionStatus === 'connected_ok' && syncStatus !== 'ok') continue;
    if (submissionStatus === 'unlinked' && syncStatus !== 'unlinked') continue;
    if (submissionStatus === 'unavailable' && syncStatus !== 'unavailable') continue;

    records.push({
      id: u._id,
      regNo: u.regNo,
      name: u.name,
      role: 'student',
      email: u.email,
      batch: `B${u.batch}`,
      batchNumber: Number(u.batch),
      section: Number(u.section),
      leetcodeUsername: u.leetcodeUsername || '',
      syncStatus,
      submissionStatusLabel: getSubmissionStatusLabel(u),
      solved: solvedCount,
      review: reviewCount,
      notStarted: notStartedCount,
      totalProblems,
      completionPct,
      registeredAt: formatIsoDate(u.createdAt),
      lastSyncedAt: formatIsoDate(u.leetcodeSync?.lastSyncedAt),
    });
  }

  records.sort((a, b) => b.solved - a.solved || a.regNo.localeCompare(b.regNo));

  const appliedFilters = ['Role: Students'];
  if (batch !== 'all') appliedFilters.push(`Batch: B${batch}`);
  if (section !== 'all') appliedFilters.push(`Section: ${section}`);
  if (startDate || endDate) appliedFilters.push(`Date: ${startDate || '...'} to ${endDate || '...'}`);
  if (problemStatus !== 'all') appliedFilters.push(`Problem Status: ${problemStatus}`);
  if (submissionStatus !== 'all') appliedFilters.push(`Sync Status: ${submissionStatus}`);

  return {
    records,
    filterSummary: appliedFilters.join(' | '),
  };
}

router.get('/reports', async (req, res) => {
  try {
    const [students, problems] = await Promise.all([
      User.find({ role: 'student' }).select('-passwordHash -profilePicture').lean(),
      Problem.find({}).lean(),
    ]);

    const { records, filterSummary } = buildFilteredReportData(students, problems, req.query);

    res.json({
      totalMembers: students.length,
      matchingCount: records.length,
      totalProblems: problems.length,
      filterSummary,
      records,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to generate report preview' });
  }
});

router.get('/reports/download', async (req, res) => {
  try {
    const format = String(req.query.format || 'csv').toLowerCase();
    if (!['csv', 'xlsx', 'pdf'].includes(format)) {
      return res.status(400).json({ error: 'Supported report formats are csv, xlsx, and pdf.' });
    }

    const [students, problems] = await Promise.all([
      User.find({ role: 'student' }).select('-passwordHash -profilePicture').lean(),
      Problem.find({}).lean(),
    ]);

    const { records, filterSummary } = buildFilteredReportData(students, problems, req.query);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const headers = [
      'Reg No',
      'Student Name',
      'Email Address',
      'Batch',
      'Section',
      'LeetCode Username',
      'Submission Status',
      'Problems Solved',
      'Need Review',
      'Not Started',
      'Completion %',
      'Registration Date',
      'Last Synced',
    ];

    const rows = records.map((r) => [
      r.regNo,
      r.name,
      r.email,
      r.batch,
      r.section,
      r.leetcodeUsername || 'Not Connected',
      r.submissionStatusLabel,
      r.solved,
      r.review,
      r.notStarted,
      `${r.completionPct}%`,
      r.registeredAt,
      r.lastSyncedAt,
    ]);

    if (format === 'csv') {
      const buf = generateCsvBuffer(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="vcc-student-report-${dateStamp}.csv"`
      );
      return res.send(buf);
    }

    if (format === 'xlsx') {
      const buf = generateXlsxBuffer('VCC Student Report', headers, rows);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="vcc-student-report-${dateStamp}.xlsx"`
      );
      return res.send(buf);
    }

    const pdfColumns = [
      { label: 'Reg No', weight: 1.15 },
      { label: 'Student Name', weight: 1.55 },
      { label: 'Email Address', weight: 1.95 },
      { label: 'Batch', weight: 0.6 },
      { label: 'Section', weight: 0.65 },
      { label: 'LeetCode User', weight: 1.3 },
      { label: 'Status', weight: 1.15 },
      { label: 'Solved', weight: 0.7 },
      { label: 'Review', weight: 0.65 },
      { label: 'Reg Date', weight: 0.95 },
    ];

    const pdfRows = records.map((r) => [
      r.regNo,
      r.name,
      r.email,
      r.batch,
      String(r.section),
      r.leetcodeUsername || 'Not Linked',
      r.submissionStatusLabel,
      `${r.solved}/${r.totalProblems}`,
      String(r.review),
      r.registeredAt,
    ]);

    const pdfBuf = generatePdfBuffer({
      title: 'VIGNAN CODING CLUB — STUDENT REPORT',
      subtitle: `Generated: ${dateStamp}  |  Matching Students: ${records.length} of ${students.length}`,
      filterSummary: `Filters: ${filterSummary}`,
      columns: pdfColumns,
      rows: pdfRows,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="vcc-student-report-${dateStamp}.pdf"`
    );
    return res.send(pdfBuf);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to download report' });
  }
});

export default router;
