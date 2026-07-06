import type {
  Alternative,
  Critique,
  Decision,
  Plan,
  ReasoningContext,
} from "./types.js";
import { estimateConfidence } from "./uncertainty.js";
import { extractByCategory, generateId } from "./utils.js";

type CritiqueTarget = Decision | Plan | Alternative;

/**
 * Critique a decision, plan, or alternative against context.
 */
export function critique(
  target: CritiqueTarget,
  context: ReasoningContext
): Critique {
  const targetInfo = resolveTarget(target);
  const strengths = identifyStrengths(target, context);
  const weaknesses = identifyWeaknesses(target, context);
  const suggestions = generateSuggestions(weaknesses, context);

  const facts = extractByCategory(context.evidence, "fact");
  const assumptions = extractByCategory(context.evidence, "assumption");
  const opinions = extractByCategory(context.evidence, "opinion");
  const unknowns = extractByCategory(context.evidence, "unknown");

  const confidence = estimateConfidence(context.evidence);

  return {
    id: generateId("critique"),
    targetId: targetInfo.id,
    targetType: targetInfo.type,
    strengths,
    weaknesses,
    suggestions,
    facts,
    assumptions,
    opinions,
    unknowns,
    confidence,
  };
}

function resolveTarget(target: CritiqueTarget): {
  id: string;
  type: "decision" | "plan" | "alternative";
} {
  if ("steps" in target) {
    return { id: target.id, type: "plan" };
  }
  if ("chosen" in target || "alternatives" in target && "rationale" in target) {
    return { id: target.id, type: "decision" };
  }
  return { id: target.id, type: "alternative" };
}

function identifyStrengths(
  target: CritiqueTarget,
  context: ReasoningContext
): string[] {
  const strengths: string[] = [];

  if ("confidence" in target && target.confidence !== undefined && target.confidence >= 0.7) {
    strengths.push("High confidence in the reasoning output.");
  }

  if ("facts" in target && Array.isArray(target.facts) && target.facts.length > 0) {
    strengths.push(`Grounded in ${target.facts.length} fact(s).`);
  }

  if ("steps" in target && target.steps.length > 0) {
    strengths.push(`Structured plan with ${target.steps.length} step(s).`);
  }

  if (context.evidence.filter((e) => e.category === "fact").length >= 3) {
    strengths.push("Supported by substantial factual evidence.");
  }

  if (strengths.length === 0) {
    strengths.push("Provides a starting point for further refinement.");
  }

  return strengths;
}

function identifyWeaknesses(
  target: CritiqueTarget,
  context: ReasoningContext
): string[] {
  const weaknesses: string[] = [];

  if ("unknowns" in target && target.unknowns.length > 0) {
    weaknesses.push(`${target.unknowns.length} unresolved unknown(s).`);
  }

  const unknownEvidence = context.evidence.filter(
    (e) => e.category === "unknown"
  );
  if (unknownEvidence.length > 2) {
    weaknesses.push("Context contains significant unknowns.");
  }

  if ("confidence" in target && target.confidence !== undefined && target.confidence < 0.5) {
    weaknesses.push("Low confidence suggests need for more analysis.");
  }

  if ("assumptions" in target && target.assumptions.length > 3) {
    weaknesses.push("Heavy reliance on assumptions.");
  }

  return weaknesses;
}

function generateSuggestions(
  weaknesses: string[],
  context: ReasoningContext
): string[] {
  const suggestions: string[] = [];

  if (weaknesses.some((w) => w.includes("unknown"))) {
    suggestions.push("Resolve key unknowns before committing to a decision.");
  }

  if (weaknesses.some((w) => w.includes("confidence"))) {
    suggestions.push("Gather additional high-confidence evidence.");
  }

  if (context.constraints.filter((c) => c.type === "hard").length > 0) {
    suggestions.push("Re-validate against all hard constraints.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Consider alternative approaches for robustness.");
  }

  return suggestions;
}
