import type { Evidence } from "./types.js";
import {
  averageEvidenceConfidence,
  clampConfidence,
} from "./utils.js";

/** Estimate confidence from evidence quality and completeness. */
export function estimateConfidenceFromEvidence(evidence: Evidence[]): number {
  if (evidence.length === 0) return 0.3;

  const base = averageEvidenceConfidence(evidence);
  const factRatio =
    evidence.filter((e) => e.category === "fact").length / evidence.length;
  const unknownPenalty =
    evidence.filter((e) => e.category === "unknown").length * 0.05;

  return clampConfidence(
    base * 0.6 + factRatio * 0.4 - unknownPenalty
  );
}
