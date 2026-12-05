import { parseQuestions, type RawQuestion } from "./services/parser";
import saaData from "@/data/questions-pdf.json";
import dvaData from "@/data/dva-c02-questions.json";
import soaData from "@/data/soa-c03-questions.json";
import aifData from "@/data/aif-c01-questions.json";

export interface Question {
  id: string;
  examNumber: number;
  questionNumber: number;
  question: string;
  options: string[];
  correctAnswer: number | number[];
  explanation: string;
  whyOthersWrong: string[];
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  awsServices: string[];
  tags: string[];
  examTip: string | null;
  memoryTrick: string | null;
  imageUrl: string | null;
  diagramMermaid: string | null;
  codeSnippet: string | null;
  estimatedFrequency: string | null;
  source: string;
  category: string;
}

function toQuestion(n: ReturnType<typeof parseQuestions>["normalized"][number], id: string): Question {
  return {
    id,
    examNumber: n.examNumber,
    questionNumber: n.questionNumber,
    question: n.question,
    options: JSON.parse(n.options),
    correctAnswer: n.correctAnswer,
    explanation: n.explanation,
    whyOthersWrong: JSON.parse(n.whyOthersWrong),
    topic: n.topic,
    difficulty: n.difficulty as Question["difficulty"],
    awsServices: JSON.parse(n.awsServices),
    tags: JSON.parse(n.tags),
    examTip: n.examTip,
    memoryTrick: n.memoryTrick,
    imageUrl: n.imageUrl,
    diagramMermaid: n.diagramMermaid,
    codeSnippet: n.codeSnippet,
    estimatedFrequency: n.estimatedFrequency,
    source: n.source,
    category: n.category,
  };
}

// Parsed once, at module load (build time on the server, first import on the client).
const saaParsed = parseQuestions(saaData as RawQuestion[], { examSize: 65, startingExamNumber: 1 });
const dvaParsed = parseQuestions(dvaData as unknown as RawQuestion[], { examSize: 65, startingExamNumber: 1 });
const soaParsed = parseQuestions(soaData as unknown as RawQuestion[], { examSize: 65, startingExamNumber: 1 });

const aifParsed = parseQuestions(aifData as unknown as RawQuestion[], { examSize: 65, startingExamNumber: 1 });

const BUNDLED_QUESTIONS: Question[] = [
  ...saaParsed.normalized.map((n, idx) => toQuestion(n, n.externalId || `saa-${idx}`)),
  ...dvaParsed.normalized.map((n, idx) => toQuestion(n, n.externalId || `dva-${idx}`)),
  ...soaParsed.normalized.map((n, idx) => toQuestion(n, n.externalId || `soa-${idx}`)),
  ...aifParsed.normalized.map((n, idx) => toQuestion(n, n.externalId || `aif-${idx}`))
];

const CUSTOM_QUESTIONS_KEY = "saa:customQuestions";

/** Reads any user-imported questions from localStorage (browser only). */
function getCustomQuestions(): Question[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_QUESTIONS_KEY);
    return raw ? (JSON.parse(raw) as Question[]) : [];
  } catch {
    return [];
  }
}

/** Merges a freshly uploaded/parsed question set into localStorage, deduped by id. */
export function saveCustomQuestions(newQuestions: Question[]) {
  if (typeof window === "undefined") return;
  const existing = getCustomQuestions();
  const byId = new Map(existing.map((q) => [q.id, q]));
  for (const q of newQuestions) byId.set(q.id, q);
  window.localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(Array.from(byId.values())));
}

export function clearCustomQuestions() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CUSTOM_QUESTIONS_KEY);
}

/** All questions available in this browser: bundled set + anything the user has imported. */
export function getAllQuestions(): Question[] {
  return [...BUNDLED_QUESTIONS, ...getCustomQuestions()];
}

export function getQuestionById(id: string): Question | undefined {
  return getAllQuestions().find((q) => q.id === id);
}

export function getTopics(category?: string): { topic: string; count: number }[] {
  const map = new Map<string, number>();
  const questions = category ? getAllQuestions().filter(q => q.category === category) : getAllQuestions();
  for (const q of questions) map.set(q.topic, (map.get(q.topic) || 0) + 1);
  return Array.from(map.entries()).map(([topic, count]) => ({ topic, count }));
}

export function getExamNumbers(category?: string): { examNumber: number; count: number }[] {
  const map = new Map<number, number>();
  const questions = category ? getAllQuestions().filter(q => q.category === category) : getAllQuestions();
  for (const q of questions) map.set(q.examNumber, (map.get(q.examNumber) || 0) + 1);
  return Array.from(map.entries())
    .map(([examNumber, count]) => ({ examNumber, count }))
    .sort((a, b) => a.examNumber - b.examNumber);
}

export function searchQuestions(params: {
  q?: string;
  topic?: string;
  difficulty?: string;
  service?: string;
  examNumber?: number;
  category?: string;
}): Question[] {
  let items = getAllQuestions();
  if (params.category) items = items.filter((q) => q.category === params.category);
  if (params.examNumber) items = items.filter((q) => q.examNumber === params.examNumber);
  if (params.topic) items = items.filter((q) => q.topic === params.topic);
  if (params.difficulty) items = items.filter((q) => q.difficulty === params.difficulty);
  if (params.service) items = items.filter((q) => q.awsServices.includes(params.service!));
  if (params.q) {
    const needle = params.q.toLowerCase();
    items = items.filter(
      (q) =>
        q.question.toLowerCase().includes(needle) ||
        q.topic.toLowerCase().includes(needle) ||
        q.tags.some((t) => t.toLowerCase().includes(needle)) ||
        q.awsServices.some((s) => s.toLowerCase().includes(needle))
    );
  }
  return items;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
