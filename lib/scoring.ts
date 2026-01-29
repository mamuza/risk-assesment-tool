/**
 * Scoring logic for the Risk Assessment Tool.
 * Location: lib/scoring.ts
 *
 * Score is computed from 5 inputs (3 sliders 0–100, 2 selections).
 * Grade: A (90+), B (80–89), C (70–79), D (60–69), F (<60).
 * Revenue-at-risk is estimated from score and baseline assumptions.
 */

export type AuditFrequency = "quarterly" | "semi-annual" | "annual" | "none";
export type DocumentationLevel =
  | "minimal"
  | "partial"
  | "comprehensive"
  | "certified";

export interface AssessmentInputs {
  complianceReadiness: number; // 0–100
  dataSecurityLevel: number; // 0–100
  auditFrequency: AuditFrequency;
  staffTrainingLevel: number; // 0–100
  documentationMaturity: DocumentationLevel;
}

export type Grade = "A" | "B" | "C" | "D" | "F";

export interface ScoreResult {
  score: number; // 0–100
  grade: Grade;
  revenueAtRiskLow: number; // USD
  revenueAtRiskHigh: number; // USD
}

// Points contributed by audit frequency (max 20)
const AUDIT_POINTS: Record<AuditFrequency, number> = {
  quarterly: 20,
  "semi-annual": 15,
  annual: 8,
  none: 0,
};

// Points contributed by documentation (max 20)
const DOC_POINTS: Record<DocumentationLevel, number> = {
  certified: 20,
  comprehensive: 15,
  partial: 8,
  minimal: 0,
};

// Sliders each contribute up to 20 points (3 × 20 = 60), selections 20 each (2 × 20 = 40). Total 100.
const SLIDER_WEIGHT = 20 / 100; // 0.2 per slider point

/**
 * Compute raw score 0–100 from inputs.
 */
export function computeScore(inputs: AssessmentInputs): number {
  const sliderScore =
    (inputs.complianceReadiness +
      inputs.dataSecurityLevel +
      inputs.staffTrainingLevel) *
    SLIDER_WEIGHT;
  const auditScore = AUDIT_POINTS[inputs.auditFrequency];
  const docScore = DOC_POINTS[inputs.documentationMaturity];
  const raw = sliderScore + auditScore + docScore;
  return Math.round(Math.min(100, Math.max(0, raw)));
}

/**
 * Map numeric score to letter grade.
 */
export function scoreToGrade(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

/**
 * Estimate revenue-at-risk range (USD) from score.
 * Higher score = lower risk. At score 0, full baseline; at score 100, minimal.
 * Tweak BASE_LOW / BASE_HIGH to match your model.
 */
const BASE_LOW = 50_000; // lower bound at score 0
const BASE_HIGH = 500_000; // upper bound at score 0

export function revenueAtRisk(score: number): { low: number; high: number } {
  const factor = 1 - score / 100; // 0 at score 100, 1 at score 0
  const low = Math.round(BASE_LOW * factor);
  const high = Math.round(BASE_HIGH * factor);
  return { low, high };
}

/**
 * Full scoring pipeline: inputs -> score, grade, revenue range.
 */
export function runScoring(inputs: AssessmentInputs): ScoreResult {
  const score = computeScore(inputs);
  const grade = scoreToGrade(score);
  const { low, high } = revenueAtRisk(score);
  return {
    score,
    grade,
    revenueAtRiskLow: low,
    revenueAtRiskHigh: high,
  };
}
