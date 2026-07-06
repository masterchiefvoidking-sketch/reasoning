import type {
  Alternative,
  Analysis,
  Critique,
  Decision,
  Explanation,
  Plan,
  ReasoningContext,
  Recommendation,
} from "./types.js";
import { summarizeEvidence } from "./evidence.js";
import { rank } from "./ranking.js";
import { estimateConfidence } from "./uncertainty.js";
import { extractByCategory, generateId } from "./utils.js";
import { estimateConfidenceFromEvidence } from "./analysis.js";

/**
 * Central reasoning engine.
 * Transforms context into decisions, plans, analyses, and recommendations.
 * Does not execute work, store information, or call external models directly.
 */

/** Analyze a reasoning context and produce structured findings. */
export function analyze(context: ReasoningContext): Analysis {
  const mode = context.mode ?? "analysis";
  const facts = extractByCategory(context.evidence, "fact");
  const assumptions = extractByCategory(context.evidence, "assumption");
  const opinions = extractByCategory(context.evidence, "opinion");
  const unknowns = extractByCategory(context.evidence, "unknown");

  const composition = summarizeEvidence(context.evidence);
  const findings: string[] = [];

  for (const goal of context.goals) {
    findings.push(
      `Goal "${goal.description}" requires evaluation against ${context.evidence.length} evidence items.`
    );
  }

  for (const constraint of context.constraints) {
    findings.push(
      `Constraint [${constraint.type}]: ${constraint.description}`
    );
  }

  if (facts.length > 0) {
    findings.push(`${facts.length} established fact(s) inform this analysis.`);
  }

  if (unknowns.length > 0) {
    findings.push(`${unknowns.length} unknown(s) may affect conclusions.`);
  }

  if (composition.assumption > composition.fact) {
    findings.push("Assumptions outnumber facts — conclusions may be fragile.");
  }

  const recommendations: string[] = extractByCategory(
    context.evidence,
    "recommendation"
  );

  if (recommendations.length === 0 && context.goals.length > 0) {
    recommendations.push(
      `Gather additional evidence to support goal: ${context.goals[0].description}`
    );
  }

  const confidence = estimateConfidenceFromEvidence(context.evidence);

  const summary =
    context.goals.length > 0
      ? `Analysis of "${context.goals[0].description}" with ${findings.length} finding(s).`
      : `General analysis with ${findings.length} finding(s).`;

  return {
    id: generateId("analysis"),
    summary,
    findings,
    facts,
    assumptions,
    opinions,
    unknowns,
    recommendations,
    confidence,
    mode,
  };
}

/** Create a plan from context. */
export { plan } from "./planner.js";

/** Critique a target against context. */
export { critique } from "./critic.js";

/** Compare alternatives. */
export { compare } from "./comparison.js";

/** Rank alternatives. */
export { rank } from "./ranking.js";

/** Produce a recommendation. */
export { recommend } from "./ranking.js";

/**
 * Synthesize a decision from context and optional alternatives.
 */
export function decide(
  context: ReasoningContext,
  alternatives: Alternative[] = []
): Decision {
  const analysis = analyze(context);
  const mode = context.mode ?? "analysis";

  let chosen: Alternative | undefined;
  let rankedAlternatives = alternatives;

  if (alternatives.length > 0) {
    rankedAlternatives = rank(alternatives);
    chosen = rankedAlternatives[0];
  }

  return {
    id: generateId("decision"),
    summary: chosen
      ? `Decision: proceed with "${chosen.label}"`
      : analysis.summary,
    chosen,
    alternatives: rankedAlternatives,
    rationale: analysis.findings.join(" "),
    facts: analysis.facts,
    assumptions: analysis.assumptions,
    opinions: analysis.opinions,
    unknowns: analysis.unknowns,
    recommendations: analysis.recommendations,
    confidence: analysis.confidence,
    mode,
  };
}

/**
 * Explain a reasoning output in structured form.
 */
export function explain(
  subject: Analysis | Decision | Plan | Critique | Recommendation,
  context?: ReasoningContext
): Explanation {
  const facts =
    "facts" in subject && Array.isArray(subject.facts)
      ? subject.facts
      : context
        ? extractByCategory(context.evidence, "fact")
        : [];

  const assumptions =
    "assumptions" in subject && Array.isArray(subject.assumptions)
      ? subject.assumptions
      : context
        ? extractByCategory(context.evidence, "assumption")
        : [];

  const reasoning: string[] = [];

  if ("findings" in subject) {
    reasoning.push(...subject.findings);
  }
  if ("rationale" in subject && typeof subject.rationale === "string") {
    reasoning.push(subject.rationale);
  }
  if ("steps" in subject) {
    reasoning.push(
      ...subject.steps.map((s) => `Step ${s.order}: ${s.description}`)
    );
  }
  if ("strengths" in subject) {
    reasoning.push(`Strengths: ${subject.strengths.join("; ")}`);
  }
  if ("weaknesses" in subject) {
    reasoning.push(`Weaknesses: ${subject.weaknesses.join("; ")}`);
  }

  const summary =
    "summary" in subject
      ? subject.summary
      : "rationale" in subject
        ? String(subject.rationale)
        : "Reasoning explanation";

  const confidence =
    "confidence" in subject
      ? subject.confidence
      : context
        ? estimateConfidence(context.evidence)
        : 0.5;

  const subjectId = "id" in subject ? subject.id : "output";

  return {
    subject: subjectId,
    summary,
    facts,
    assumptions,
    reasoning,
    confidence,
  };
}

export type { CompareOptions } from "./comparison.js";
