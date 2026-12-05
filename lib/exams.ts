/**
 * Per-exam settings. Keyed by the `category` value stored on each question.
 * SAA/DVA/SOA keep the app's original defaults; AIF-C01 uses the real exam's
 * format (65 questions, 90 minutes, 700/1000 to pass).
 */
export interface ExamConfig {
  id: string;
  label: string;
  title: string;
  timeLimitSec: number;
  passPercent: number;
}

const DEFAULT_CONFIG = { timeLimitSec: 9360, passPercent: 72 };

export const EXAM_CONFIGS: Record<string, ExamConfig> = {
  "SAA-C03": { id: "SAA-C03", label: "SAA-C03", title: "AWS Solutions Architect Associate", ...DEFAULT_CONFIG },
  "DVA-C02": { id: "DVA-C02", label: "DVA-C02", title: "AWS Developer Associate", ...DEFAULT_CONFIG },
  "SOA-C03": { id: "SOA-C03", label: "SOA-C03", title: "AWS CloudOps Engineer Associate", ...DEFAULT_CONFIG },
  "AIF-C01": { id: "AIF-C01", label: "AIF-C01", title: "AWS Certified AI Practitioner", timeLimitSec: 5400, passPercent: 70 },
};

export function getExamConfig(category?: string | null): ExamConfig {
  return EXAM_CONFIGS[category || "SAA-C03"] || EXAM_CONFIGS["SAA-C03"];
}
