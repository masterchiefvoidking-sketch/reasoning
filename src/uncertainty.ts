import type { Confidence, Evidence } from "./types.js";
import { clampConfidence, averageEvidenceConfidence } from "./utils.js";

/**
 * Estimate overall confidence for a reasoning output.
 * Considers evidence quality, unknown count, and optional override factors.
 */
export function estimateConfidence(
  evidence: Evidence[],
  options?: {
    unknownCount?: number;
    assumptionCount?: number;
    factorOverrides?: Partial<{
      evidenceWeight: number;
      completenessWeight: number;
      unknownPenalty: number;
    }>;
  }
): Confidence {
  const {
    unknownCount = evidence.filter((e) => e.category === "unknown").length,
    assumptionCount = evidence.filter((e) => e.category === "assumption").length,
    factorOverrides = {},
  } = options ?? {};

  const evidenceWeight = factorOverrides.evidenceWeight ?? 0.5;
  const completenessWeight = factorOverrides.completenessWeight ?? 0.3;
  const unknownPenalty = factorOverrides.unknownPenalty ?? 0.05;

  const evidenceConfidence = averageEvidenceConfidence(evidence);

  const factCount = evidence.filter((e) => e.category === "fact").length;
  const completeness =
    evidence.length > 0 ? factCount / evidence.length : 0;

  const penalty =
    unknownCount * unknownPenalty + assumptionCount * 0.02;

  const raw =
    evidenceConfidence * evidenceWeight +
    completeness * completenessWeight +
    0.2 -
    penalty;

  return clampConfidence(raw);
}

/** Assess uncertainty level as a human-readable label. */
export function uncertaintyLabel(confidence: Confidence): string {
  if (confidence >= 0.85) return "high";
  if (confidence >= 0.65) return "moderate";
  if (confidence >= 0.4) return "low";
  return "very-low";
}

/** Identify gaps that increase uncertainty. */
export function identifyUncertaintyGaps(evidence: Evidence[]): string[] {
  const gaps: string[] = [];

  const unknowns = evidence.filter((e) => e.category === "unknown");
  for (const u of unknowns) {
    gaps.push(`Unknown: ${u.content}`);
  }

  const factCount = evidence.filter((e) => e.category === "fact").length;
  if (evidence.length > 0 && factCount / evidence.length < 0.3) {
    gaps.push("Insufficient factual evidence relative to total evidence.");
  }

  const lowConfidence = evidence.filter(
    (e) => e.confidence !== undefined && e.confidence < 0.4
  );
  if (lowConfidence.length > 0) {
    gaps.push(
      `${lowConfidence.length} evidence item(s) have low individual confidence.`
    );
  }

  return gaps;
}
