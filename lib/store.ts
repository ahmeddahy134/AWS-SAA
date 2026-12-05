import { getExamConfig } from "./exams";
import { getAllQuestions, getQuestionById, shuffle, type Question } from "./questions";

const SESSIONS_KEY = "saa:sessions";
const BOOKMARKS_KEY = "saa:bookmarks";
const CATEGORY_KEY = "saa:selectedCategory";

export interface StoredAttempt {
  questionId: string;
  selectedAnswer: number | number[] | null;
  isCorrect: boolean | null;
  timeSpentSec: number;
  answeredAt: string | null;
}

export interface StoredSession {
  id: string;
  mode: "exam" | "practice" | "random";
  examNumber: number | null;
  status: "in_progress" | "submitted";
  questionIds: string[];
  flaggedIds: string[];
  startedAt: string;
  submittedAt: string | null;
  durationSec: number;
  timeLimitSec: number;
  category?: string;
  score: number | null;
  passed: boolean | null;
  attempts: Record<string, StoredAttempt>;
}

export interface StoredBookmark {
  id: string;
  questionId: string;
  type: "favorite" | "review_later" | "flagged";
  createdAt: string;
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function getSessions(): StoredSession[] {
  return readJson<StoredSession[]>(SESSIONS_KEY, []);
}
function saveSessions(sessions: StoredSession[]) {
  writeJson(SESSIONS_KEY, sessions);
}

export function getSelectedCategory(): string {
  return readJson<string>(CATEGORY_KEY, "SAA-C03");
}

export function setSelectedCategory(category: string) {
  writeJson(CATEGORY_KEY, category);
}

// ---------- Sessions (exam / practice / random) ----------

export function startSession(opts: {
  mode: "exam" | "practice" | "random";
  examNumber?: number;
  topic?: string;
  size?: number;
  category?: string;
}): { session: StoredSession; questions: Question[] } {
  const size = opts.size ?? 65;
  let questions: Question[];

  const allCatQuestions = getAllQuestions().filter(q => q.category === (opts.category || getSelectedCategory()));

  if (opts.mode === "random") {
    questions = shuffle(allCatQuestions).slice(0, size);
  } else if (opts.examNumber) {
    questions = allCatQuestions
      .filter((q) => q.examNumber === opts.examNumber)
      .sort((a, b) => a.questionNumber - b.questionNumber);
  } else {
    let all = allCatQuestions;
    if (opts.topic) {
      all = all.filter((q) => q.topic === opts.topic);
    }
    questions = all
      .sort((a, b) => a.examNumber - b.examNumber || a.questionNumber - b.questionNumber)
      .slice(0, opts.size ? size : all.length);
  }

  const attempts: Record<string, StoredAttempt> = {};
  for (const q of questions) {
    attempts[q.id] = { questionId: q.id, selectedAnswer: null, isCorrect: null, timeSpentSec: 0, answeredAt: null };
  }

  const session: StoredSession = {
    id: uid(),
    mode: opts.mode,
    examNumber: opts.mode === "random" ? null : opts.examNumber ?? null,
    status: "in_progress",
    questionIds: questions.map((q) => q.id),
    flaggedIds: [],
    startedAt: new Date().toISOString(),
    submittedAt: null,
    durationSec: 0,
    category: opts.category || getSelectedCategory(),
    timeLimitSec: getExamConfig(opts.category || getSelectedCategory()).timeLimitSec,
    score: null,
    passed: null,
    attempts,
  };

  const sessions = getSessions();
  sessions.push(session);
  saveSessions(sessions);

  return { session, questions };
}

export function getSession(id: string): StoredSession | undefined {
  return getSessions().find((s) => s.id === id);
}

export function answerQuestion(
  sessionId: string,
  questionId: string,
  selectedAnswer: number | number[],
  timeSpentSec = 0
): { isCorrect: boolean; correctAnswer: number | number[] } | null {
  const question = getQuestionById(questionId);
  if (!question) return null;

  const sessions = getSessions();
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return null;

  let isCorrect = false;
  if (Array.isArray(question.correctAnswer)) {
    isCorrect = Array.isArray(selectedAnswer) &&
      selectedAnswer.length === question.correctAnswer.length &&
      selectedAnswer.every((a) => (question.correctAnswer as number[]).includes(a));
  } else {
    isCorrect = selectedAnswer === question.correctAnswer;
  }

  session.attempts[questionId] = {
    questionId,
    selectedAnswer,
    isCorrect,
    timeSpentSec,
    answeredAt: new Date().toISOString(),
  };
  saveSessions(sessions);

  return { isCorrect, correctAnswer: question.correctAnswer };
}

export function toggleFlag(sessionId: string, questionId: string): string[] {
  const sessions = getSessions();
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return [];
  session.flaggedIds = session.flaggedIds.includes(questionId)
    ? session.flaggedIds.filter((id) => id !== questionId)
    : [...session.flaggedIds, questionId];
  saveSessions(sessions);
  return session.flaggedIds;
}

export function autosaveDuration(sessionId: string, durationSec: number) {
  const sessions = getSessions();
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return;
  session.durationSec = durationSec;
  saveSessions(sessions);
}

export function submitSession(sessionId: string) {
  const sessions = getSessions();
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return null;

  const attemptList = Object.values(session.attempts);
  const total = attemptList.length;
  const correct = attemptList.filter((a) => a.isCorrect).length;
  const skipped = attemptList.filter((a) => a.selectedAnswer === null).length;
  const score = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0;
  const sessionCategory = session.category || getQuestionById(session.questionIds[0])?.category;
  const passed = score >= getExamConfig(sessionCategory).passPercent;

  session.status = "submitted";
  session.submittedAt = new Date().toISOString();
  session.score = score;
  session.passed = passed;
  saveSessions(sessions);

  const topicBreakdown: Record<string, { correct: number; total: number }> = {};
  const difficultyBreakdown: Record<string, { correct: number; total: number }> = {};
  const serviceBreakdown: Record<string, { correct: number; total: number }> = {};
  const questionResults: any[] = [];

  for (const a of attemptList) {
    const q = getQuestionById(a.questionId);
    if (!q) continue;
    const bump = (map: Record<string, { correct: number; total: number }>, key: string) => {
      map[key] = map[key] || { correct: 0, total: 0 };
      map[key].total += 1;
      if (a.isCorrect) map[key].correct += 1;
    };
    bump(topicBreakdown, q.topic);
    bump(difficultyBreakdown, q.difficulty);
    q.awsServices.forEach((s) => bump(serviceBreakdown, s));

    questionResults.push({
      questionId: a.questionId,
      questionNumber: q.questionNumber,
      question: q.question,
      selectedAnswer: a.selectedAnswer,
      correctAnswer: q.correctAnswer,
      isCorrect: a.isCorrect,
      explanation: q.explanation,
    });
  }

  return {
    sessionId: session.id,
    total,
    correct,
    incorrect: total - correct - skipped,
    skipped,
    score,
    passed,
    durationSec: session.durationSec,
    topicBreakdown,
    difficultyBreakdown,
    serviceBreakdown,
    questions: questionResults,
  };
}

// ---------- Bookmarks ----------

function getBookmarksRaw(): StoredBookmark[] {
  return readJson<StoredBookmark[]>(BOOKMARKS_KEY, []);
}
function saveBookmarks(bookmarks: StoredBookmark[]) {
  writeJson(BOOKMARKS_KEY, bookmarks);
}

export function listBookmarks(type?: string): { bookmark: StoredBookmark; question: Question }[] {
  return getBookmarksRaw()
    .filter((b) => !type || b.type === type)
    .map((b) => ({ bookmark: b, question: getQuestionById(b.questionId)! }))
    .filter((b) => !!b.question)
    .sort((a, b) => (a.bookmark.createdAt < b.bookmark.createdAt ? 1 : -1));
}

export function addBookmark(questionId: string, type: StoredBookmark["type"] = "favorite") {
  const bookmarks = getBookmarksRaw();
  if (bookmarks.some((b) => b.questionId === questionId && b.type === type)) return;
  bookmarks.push({ id: uid(), questionId, type, createdAt: new Date().toISOString() });
  saveBookmarks(bookmarks);
}

export function removeBookmark(questionId: string, type: StoredBookmark["type"] = "favorite") {
  saveBookmarks(getBookmarksRaw().filter((b) => !(b.questionId === questionId && b.type === type)));
}

export function getIncorrectQuestions(): Question[] {
  const seen = new Set<string>();
  const result: Question[] = [];
  // Most recent sessions first
  const sessions = [...getSessions()].sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));
  for (const session of sessions) {
    for (const attempt of Object.values(session.attempts)) {
      if (attempt.isCorrect === false && !seen.has(attempt.questionId)) {
        const q = getQuestionById(attempt.questionId);
        if (q) {
          result.push(q);
          seen.add(attempt.questionId);
        }
      }
    }
  }
  return result;
}

// ---------- Analytics ----------

export function getAnalyticsSummary() {
  const sessions = getSessions();
  const allAttempts = sessions.flatMap((s) => Object.values(s.attempts)).filter((a) => a.selectedAnswer !== null);

  const totalSolved = allAttempts.length;
  const correct = allAttempts.filter((a) => a.isCorrect).length;
  const accuracy = totalSolved > 0 ? Math.round((correct / totalSolved) * 1000) / 10 : 0;
  const avgTimeSec =
    totalSolved > 0 ? Math.round(allAttempts.reduce((sum, a) => sum + a.timeSpentSec, 0) / totalSolved) : 0;

  const submitted = sessions.filter((s) => s.status === "submitted");
  const avgScore =
    submitted.length > 0
      ? Math.round((submitted.reduce((sum, s) => sum + (s.score ?? 0), 0) / submitted.length) * 10) / 10
      : 0;

  const totalQuestions = getAllQuestions().length;

  return {
    totalQuestions,
    totalSolved,
    accuracy,
    avgScore,
    avgTimeSec,
    questionsRemaining: Math.max(totalQuestions - totalSolved, 0),
    examsCompleted: submitted.length,
    progressOverTime: submitted
      .sort((a, b) => (a.submittedAt! < b.submittedAt! ? -1 : 1))
      .map((s) => ({ date: s.submittedAt, score: s.score, passed: s.passed })),
  };
}

export function getAnalyticsTopics() {
  const sessions = getSessions();
  const map: Record<string, { correct: number; total: number }> = {};

  for (const s of sessions) {
    for (const a of Object.values(s.attempts)) {
      if (a.selectedAnswer === null) continue;
      const q = getQuestionById(a.questionId);
      if (!q) continue;
      map[q.topic] = map[q.topic] || { correct: 0, total: 0 };
      map[q.topic].total += 1;
      if (a.isCorrect) map[q.topic].correct += 1;
    }
  }

  const rows = Object.entries(map).map(([topic, v]) => ({
    topic,
    total: v.total,
    correct: v.correct,
    accuracy: Math.round((v.correct / v.total) * 1000) / 10,
  }));
  rows.sort((a, b) => a.accuracy - b.accuracy);

  return {
    weakest: rows.slice(0, 5),
    strongest: [...rows].sort((a, b) => b.accuracy - a.accuracy).slice(0, 5),
    all: rows,
  };
}

export function getAnalyticsServices() {
  const sessions = getSessions();
  const map: Record<string, number> = {};

  for (const s of sessions) {
    for (const a of Object.values(s.attempts)) {
      if (a.isCorrect !== false) continue;
      const q = getQuestionById(a.questionId);
      if (!q) continue;
      q.awsServices.forEach((svc) => (map[svc] = (map[svc] || 0) + 1));
    }
  }

  return Object.entries(map)
    .map(([service, missedCount]) => ({ service, missedCount }))
    .sort((a, b) => b.missedCount - a.missedCount);
}

// ---------- Export helpers (client-side CSV/JSON downloads) ----------

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => `"${(Array.isArray(v) ? v.join("; ") : String(v ?? "")).replace(/"/g, '""')}"`;
  return [headers.join(","), ...rows.map((row) => headers.map((h) => escape(row[h])).join(","))].join("\n");
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportWrongQuestions(format: "csv" | "json") {
  const questions = getIncorrectQuestions();
  if (format === "csv") downloadFile("wrong-questions.csv", toCsv(questions as any), "text/csv");
  else downloadFile("wrong-questions.json", JSON.stringify(questions, null, 2), "application/json");
}

export function exportBookmarks(format: "csv" | "json") {
  const rows = listBookmarks().map(({ bookmark, question }) => ({ type: bookmark.type, ...question }));
  if (format === "csv") downloadFile("bookmarked-questions.csv", toCsv(rows as any), "text/csv");
  else downloadFile("bookmarked-questions.json", JSON.stringify(rows, null, 2), "application/json");
}

export function exportPerformanceReport() {
  const sessions = getSessions()
    .filter((s) => s.status === "submitted")
    .map((s) => ({
      sessionId: s.id,
      mode: s.mode,
      examNumber: s.examNumber,
      score: s.score,
      passed: s.passed,
      durationSec: s.durationSec,
      submittedAt: s.submittedAt,
    }));
  downloadFile("performance-report.json", JSON.stringify(sessions, null, 2), "application/json");
}

// ---------- Reset ----------

export function resetAllProgress() {
  writeJson(SESSIONS_KEY, []);
  writeJson(BOOKMARKS_KEY, []);
}
