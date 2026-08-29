/**
 * Import Parser Service
 * ----------------------
 * Normalizes an array of raw question objects (from a JSON upload) into
 * the shape our Prisma `Question` model expects, filling in sensible
 * defaults and auto-generating an explanation skeleton when one is missing.
 *
 * This module is intentionally generic: it does not ship with, nor depend
 * on, any specific question content. Point it at any JSON file that
 * follows (or roughly follows) the RawQuestion shape below and it will
 * import it. It's the same code path used by the sample seed data.
 */

import { z } from "zod";

export const RawQuestionSchema = z.object({
  id: z.string().nullable().optional(),
  examNumber: z.number().int().positive().nullable().optional(),
  questionNumber: z.number().int().positive().nullable().optional(),
  question: z.string().min(1),
  options: z.array(z.string()).min(2),
  correctAnswer: z.union([z.number().int().min(0), z.array(z.number().int().min(0))]),
  explanation: z.string().nullable().optional(),
  whyOthersWrong: z.array(z.string()).nullable().optional(),
  topic: z.string().nullable().optional(),
  awsServices: z.array(z.string()).nullable().optional(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]).nullable().optional(),
  tags: z.array(z.string()).nullable().optional(),
  examTip: z.string().nullable().optional(),
  memoryTrick: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  diagramMermaid: z.string().nullable().optional(),
  codeSnippet: z.string().nullable().optional(),
  estimatedFrequency: z.string().nullable().optional(),
  source: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
});

export type RawQuestion = z.infer<typeof RawQuestionSchema>;

export interface NormalizedQuestion {
  externalId: string | null;
  examNumber: number;
  questionNumber: number;
  question: string;
  options: string; // JSON string
  correctAnswer: number | number[];
  explanation: string;
  whyOthersWrong: string; // JSON string
  topic: string;
  difficulty: string;
  awsServices: string; // JSON string
  tags: string; // JSON string
  examTip: string | null;
  memoryTrick: string | null;
  imageUrl: string | null;
  diagramMermaid: string | null;
  codeSnippet: string | null;
  estimatedFrequency: string | null;
  source: string;
  category: string;
}

const KNOWN_SERVICES = [
  "S3", "EC2", "Lambda", "DynamoDB", "RDS", "Aurora", "VPC", "IAM", "KMS",
  "CloudFront", "Route 53", "API Gateway", "ECS", "EKS", "Fargate", "SQS",
  "SNS", "EventBridge", "Kinesis", "EBS", "EFS", "FSx", "CloudWatch",
  "CloudTrail", "Config", "WAF", "Shield", "Auto Scaling", "ALB", "NLB",
  "Organizations", "Control Tower", "Secrets Manager", "Parameter Store",
  "Direct Connect", "Site-to-Site VPN", "Transit Gateway", "NAT Gateway",
  "Storage Gateway", "DataSync", "Snowball", "Backup", "Step Functions",
  "Redshift", "Athena", "Glue", "CloudFormation", "Elastic Beanstalk",
  "Global Accelerator", "ACM",
];

function detectServices(text: string): string[] {
  const found = new Set<string>();
  for (const svc of KNOWN_SERVICES) {
    if (text.toLowerCase().includes(svc.toLowerCase())) found.add(svc);
  }
  return Array.from(found);
}

function detectTopic(services: string[]): string {
  const map: Record<string, string> = {
    S3: "Storage", EBS: "Storage", EFS: "Storage", FSx: "Storage",
    "Storage Gateway": "Storage", DataSync: "Migration", Snowball: "Migration",
    Backup: "Storage", EC2: "Compute", "Auto Scaling": "Compute",
    Lambda: "Serverless", Fargate: "Serverless", "API Gateway": "Serverless",
    "Step Functions": "Serverless", DynamoDB: "Databases", RDS: "Databases",
    Aurora: "Databases", Redshift: "Analytics", Athena: "Analytics",
    Glue: "Analytics", Kinesis: "Analytics", VPC: "Networking",
    "Direct Connect": "Networking", "Site-to-Site VPN": "Networking",
    "Transit Gateway": "Networking", "NAT Gateway": "Networking",
    CloudFront: "Networking", "Route 53": "Networking",
    "Global Accelerator": "Networking", ALB: "Networking", NLB: "Networking",
    IAM: "Security", KMS: "Security", "Secrets Manager": "Security",
    "Parameter Store": "Security", WAF: "Security", Shield: "Security",
    ACM: "Security", CloudWatch: "Monitoring", CloudTrail: "Monitoring",
    Config: "Monitoring", ECS: "Containers", EKS: "Containers",
    Organizations: "Management & Governance",
    "Control Tower": "Management & Governance",
    CloudFormation: "Management & Governance",
    "Elastic Beanstalk": "Management & Governance",
    SQS: "Application Integration", SNS: "Application Integration",
    EventBridge: "Application Integration",
  };
  for (const svc of services) {
    if (map[svc]) return map[svc];
  }
  return "General";
}

/**
 * Generates a basic explanation skeleton when the source data doesn't
 * provide one. This is a *placeholder* generator (template-based, not an
 * AI call) so the pipeline never silently drops a question for lacking
 * an explanation. Replace/extend `generateExplanation` with a call to an
 * LLM if you want richer auto-generated explanations for your own content.
 */
function generateExplanation(q: RawQuestion): string {
  const correctText = Array.isArray(q.correctAnswer)
    ? q.correctAnswer.map(idx => q.options[idx]).join('", "')
    : q.options[q.correctAnswer as number];
  return (
    `The correct answer is "${correctText}". ` +
    `[Auto-generated placeholder — no explanation was provided in the source data. ` +
    `Replace this with a full write-up of why this option satisfies the scenario's ` +
    `requirements before using this question for serious study.]`
  );
}

function generateWhyOthersWrong(q: RawQuestion): string[] {
  const correct = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer as number];
  return q.options.map((opt, idx) => {
    if (correct.includes(idx)) return "";
    return `[Auto-generated placeholder — explain why "${opt}" does not satisfy the scenario's requirements.]`;
  });
}

export interface ParseResult {
  normalized: NormalizedQuestion[];
  errors: { index: number; message: string }[];
  generatedExplanationCount: number;
}

/**
 * Parses and normalizes a raw array of question-like objects.
 * Assigns exam numbers in blocks of `examSize` (default 65, matching the
 * real SAA-C03 exam length) based on the order questions appear in.
 */
export function parseQuestions(
  raw: unknown[],
  options: { examSize?: number; startingExamNumber?: number } = {}
): ParseResult {
  const examSize = options.examSize ?? 65;
  const startingExamNumber = options.startingExamNumber ?? 1;

  const normalized: NormalizedQuestion[] = [];
  const errors: ParseResult["errors"] = [];
  let generatedExplanationCount = 0;

  raw.forEach((item, index) => {
    const parsed = RawQuestionSchema.safeParse(item);
    if (!parsed.success) {
      errors.push({ index, message: parsed.error.issues.map((i) => i.message).join("; ") });
      return;
    }
    const q = parsed.data;
    const services = q.awsServices?.length ? q.awsServices : detectServices(q.question);
    const topic = q.topic || detectTopic(services);
    const hasExplanation = !!q.explanation && q.explanation.trim().length > 0;
    if (!hasExplanation) generatedExplanationCount++;

    const seqIndexWithinExam = index % examSize;
    const examOffset = Math.floor(index / examSize);

    normalized.push({
      externalId: q.id ?? null,
      examNumber: q.examNumber ?? startingExamNumber + examOffset,
      questionNumber: q.questionNumber ?? seqIndexWithinExam + 1,
      question: q.question.trim(),
      options: JSON.stringify(q.options.map((o) => o.trim())),
      correctAnswer: q.correctAnswer,
      explanation: hasExplanation ? q.explanation!.trim() : generateExplanation(q),
      whyOthersWrong: JSON.stringify(
        q.whyOthersWrong && q.whyOthersWrong.length === q.options.length
          ? q.whyOthersWrong
          : generateWhyOthersWrong(q)
      ),
      topic,
      difficulty: q.difficulty ?? "Medium",
      awsServices: JSON.stringify(services),
      tags: JSON.stringify(q.tags ?? []),
      examTip: q.examTip ?? null,
      memoryTrick: q.memoryTrick ?? null,
      imageUrl: q.imageUrl ?? null,
      diagramMermaid: q.diagramMermaid ?? null,
      codeSnippet: q.codeSnippet ?? null,
      estimatedFrequency: q.estimatedFrequency ?? null,
      source: q.source ?? "imported",
      category: q.category ?? "SAA-C03",
    });
  });

  return { normalized, errors, generatedExplanationCount };
}
