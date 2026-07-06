import type { Constraint, Decision, ValidationResult } from "./types.js";

/**
 * Validate a decision against constraints and structural requirements.
 */
export function validateDecision(
  decision: Decision,
  constraints: Constraint[] = []
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!decision.summary || decision.summary.trim().length === 0) {
    errors.push("Decision must have a non-empty summary.");
  }

  if (decision.confidence < 0 || decision.confidence > 1) {
    errors.push("Decision confidence must be between 0 and 1.");
  }

  if (decision.chosen && decision.alternatives.length === 0) {
    warnings.push("Decision has a chosen alternative but no alternatives list.");
  }

  if (
    decision.chosen &&
    !decision.alternatives.some((a) => a.id === decision.chosen!.id)
  ) {
    errors.push("Chosen alternative is not present in alternatives list.");
  }

  if (decision.unknowns.length > decision.facts.length) {
    warnings.push("More unknowns than facts — decision may be premature.");
  }

  if (decision.assumptions.length > 5) {
    warnings.push("High assumption count — consider gathering more evidence.");
  }

  for (const constraint of constraints) {
    if (constraint.type === "hard") {
      const violated = checkConstraintViolation(decision, constraint);
      if (violated) {
        errors.push(`Hard constraint violated: ${constraint.description}`);
      }
    }
  }

  if (decision.confidence < 0.3) {
    warnings.push("Very low confidence — recommend deferring decision.");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

function checkConstraintViolation(
  decision: Decision,
  constraint: Constraint
): boolean {
  const text = [
    decision.summary,
    decision.rationale,
    ...decision.recommendations,
  ]
    .join(" ")
    .toLowerCase();

  const marker = `violate:${constraint.id}`;
  return text.includes(marker);
}
