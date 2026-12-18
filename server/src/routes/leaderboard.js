import express from 'express';
import User from '../models/User.js';
import Problem from '../models/Problem.js';
import { ALL_SECTIONS, BATCH_CONFIG } from '../config/batchConfig.js';
import { requireAuth } from '../middleware/auth.js';
import { computeProgressSummary } from '../utils/progressSummary.js';

const router = express.Router();

function buildLeaderboard(students, allowedSections, problems) {
  const totalProblems = problems.length;
  const sectionAgg = new Map();
  for (const sec of allowedSections) {
    sectionAgg.set(sec, {
      section: sec,
      registeredStudents: 0,
      activeStudents: 0,
      totalSolved: 0,
      totalReview: 0,
      avgSolvedPerStudent: 0,
      avgCompletionPct: 0,
    });
  }

  const studentRankings = [];

  for (const st of students) {
    const summary = computeProgressSummary(problems, st.progress);
    const solved = summary.solvedCount;
    const review = summary.reviewCount;

    const secEntry = sectionAgg.get(st.section);
    if (secEntry) {
      secEntry.registeredStudents += 1;
      if (solved > 0 || review > 0) secEntry.activeStudents += 1;
      secEntry.totalSolved += solved;
      secEntry.totalReview += review;
    }

    studentRankings.push({
      id: st._id,
      regNo: st.regNo,
      name: st.name,
      section: st.section,
      solved,
      review,
      completionPct: summary.overallPercentage,
    });
  }

  const sections = Array.from(sectionAgg.values()).map((s) => {
    const denom = s.registeredStudents || 1;
    const avgSolved = s.registeredStudents ? Number((s.totalSolved / denom).toFixed(1)) : 0;
    const avgPct =
      s.registeredStudents && totalProblems
        ? Number(((s.totalSolved / (s.registeredStudents * totalProblems)) * 100).toFixed(1))
        : 0;
    return {
      ...s,
      avgSolvedPerStudent: avgSolved,
      avgCompletionPct: avgPct,
    };
  });

  sections.sort((a, b) => {
    if (b.avgCompletionPct !== a.avgCompletionPct) return b.avgCompletionPct - a.avgCompletionPct;
    if (b.totalSolved !== a.totalSolved) return b.totalSolved - a.totalSolved;
    if (b.registeredStudents !== a.registeredStudents) return b.registeredStudents - a.registeredStudents;
    return a.section - b.section;
  });

  studentRankings.sort(
    (a, b) =>
      b.solved - a.solved ||
      b.review - a.review ||
      String(a.regNo || '').localeCompare(String(b.regNo || ''))
  );

  // Assign shared competition ranks (1, 1, 3, ...) based on verified solved count
  let currentRank = 0;
  let prevSolved = null;
  const rankedStudents = studentRankings.map((student, index) => {
    if (prevSolved === null || student.solved !== prevSolved) {
      currentRank = index + 1;
      prevSolved = student.solved;
    }
    return {
      ...student,
      rank: currentRank,
    };
  });

  return {
    sections,
    students: rankedStudents,
    topStudents: rankedStudents.slice(0, 15),
    participantCount: students.length,
  };
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const scope = req.query.scope === 'overall' ? 'overall' : 'cohort';
    const userBatch = req.user.batch;
    const cohortSections = BATCH_CONFIG[userBatch]?.sections || [req.user.section];

    const query =
      scope === 'cohort'
        ? { role: 'student', batch: userBatch }
        : { role: 'student' };

    const [students, problems] = await Promise.all([
      User.find(query).select('regNo name section progress').lean(),
      Problem.find({}).lean(),
    ]);

    const allowedSections = scope === 'cohort' ? cohortSections : ALL_SECTIONS;
    const board = buildLeaderboard(students, allowedSections, problems);

    res.json({
      scope,
      totalProblems: problems.length,
      ...board,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to compute leaderboard' });
  }
});

export default router;
