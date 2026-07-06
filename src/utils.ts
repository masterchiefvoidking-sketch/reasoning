import type { Evidence, EpistemicCategory } from "./types.js";

/** Generate a unique identifier for reasoning artifacts. */
export function generateId(prefix: string): string {
  const suffix = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${suffix}`;
}

/** Clamp confidence to the valid 0–1 range. */
export function clampConfidence(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/** Extract content strings by epistemic category from evidence. */
export function extractByCategory(
  evidence: Evidence[],
  category: EpistemicCategory
): string[] {
  return evidence
    .filter((e) => e.category === category)
    .map((e) => e.content);
}

/** Compute a weighted average confidence from evidence items. */
export function averageEvidenceConfidence(evidence: Evidence[]): number {
  if (evidence.length === 0) return 0.5;

  let totalWeight = 0;
  let weightedSum = 0;

  for (const item of evidence) {
    const weight = item.weight ?? 1;
    const confidence = item.confidence ?? 0.5;
    weightedSum += confidence * weight;
    totalWeight += weight;
  }

  return clampConfidence(totalWeight > 0 ? weightedSum / totalWeight : 0.5);
}

/** Check whether hard constraints are satisfied by a description. */
export function satisfiesConstraints(
  description: string,
  constraints: { description: string; type: "hard" | "soft" }[]
): { satisfied: boolean; violations: string[] } {
  const violations: string[] = [];
  const lower = description.toLowerCase();

  for (const constraint of constraints) {
    if (constraint.type !== "hard") continue;
    const keyword = constraint.description.toLowerCase().slice(0, 20);
    if (keyword.length > 3 && lower.includes("violate") && lower.includes(keyword)) {
      violations.push(constraint.description);
    }
  }

  return { satisfied: violations.length === 0, violations };
}
