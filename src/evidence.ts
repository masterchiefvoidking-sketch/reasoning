import type { Evidence } from "./types.js";
import { clampConfidence } from "./utils.js";

/** Classify and normalize evidence items. */
export function normalizeEvidence(evidence: Evidence[]): Evidence[] {
  return evidence.map((item) => ({
    ...item,
    weight: item.weight ?? 1,
    confidence: item.confidence !== undefined ? clampConfidence(item.confidence) : undefined,
  }));
}

/** Filter evidence by minimum confidence threshold. */
export function filterByConfidence(
  evidence: Evidence[],
  minConfidence: number
): Evidence[] {
  return evidence.filter(
    (e) => e.confidence === undefined || e.confidence >= minConfidence
  );
}

/** Merge evidence arrays, deduplicating by id. */
export function mergeEvidence(...batches: Evidence[][]): Evidence[] {
  const seen = new Map<string, Evidence>();

  for (const batch of batches) {
    for (const item of batch) {
      seen.set(item.id, item);
    }
  }

  return Array.from(seen.values());
}

/** Summarize evidence composition by category. */
export function summarizeEvidence(evidence: Evidence[]): Record<string, number> {
  const summary: Record<string, number> = {
    fact: 0,
    assumption: 0,
    opinion: 0,
    unknown: 0,
    recommendation: 0,
  };

  for (const item of evidence) {
    summary[item.category] = (summary[item.category] ?? 0) + 1;
  }

  return summary;
}
