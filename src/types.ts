/**
 * Core types for the reasoning engine.
 * Reasoning transforms information into decisions — it does not execute, store, or replace models.
 */

/** Confidence level for reasoning outputs (0–1). */
export type Confidence = number;

/** Categories for separating epistemic content. */
export type EpistemicCategory =
  | "fact"
  | "assumption"
  | "opinion"
  | "unknown"
  | "recommendation";

/** Supported reasoning modes. */
export type ReasoningMode =
  | "analysis"
  | "planning"
  | "comparison"
  | "critique"
  | "prioritization"
  | "brainstorming"
  | "trade-off-evaluation"
  | "risk-assessment";

/** A user or system goal driving reasoning. */
export interface Goal {
  id: string;
  description: string;
  priority?: number;
  successCriteria?: string[];
}

/** A constraint limiting valid decisions or plans. */
export interface Constraint {
  id: string;
  description: string;
  type: "hard" | "soft";
  source?: string;
}

/** A piece of evidence with epistemic classification. */
export interface Evidence {
  id: string;
  content: string;
  category: EpistemicCategory;
  source?: string;
  weight?: number;
  confidence?: Confidence;
}

/** An alternative option under consideration. */
export interface Alternative {
  id: string;
  label: string;
  description: string;
  pros?: string[];
  cons?: string[];
  score?: number;
  confidence?: Confidence;
}

/** A structured decision output. */
export interface Decision {
  id: string;
  summary: string;
  chosen?: Alternative;
  alternatives: Alternative[];
  rationale: string;
  facts: string[];
  assumptions: string[];
  opinions: string[];
  unknowns: string[];
  recommendations: string[];
  confidence: Confidence;
  mode: ReasoningMode;
}

/** A step within a plan. */
export interface PlanStep {
  id: string;
  description: string;
  order: number;
  dependencies?: string[];
  estimatedEffort?: string;
}

/** A structured plan output. */
export interface Plan {
  id: string;
  goal: Goal;
  steps: PlanStep[];
  constraints: Constraint[];
  assumptions: string[];
  risks: string[];
  confidence: Confidence;
}

/** A critique of a decision, plan, or alternative. */
export interface Critique {
  id: string;
  targetId: string;
  targetType: "decision" | "plan" | "alternative";
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  facts: string[];
  assumptions: string[];
  opinions: string[];
  unknowns: string[];
  confidence: Confidence;
}

/** A ranked recommendation. */
export interface Recommendation {
  id: string;
  summary: string;
  alternatives: Alternative[];
  ranking: string[];
  rationale: string;
  facts: string[];
  assumptions: string[];
  unknowns: string[];
  confidence: Confidence;
}

/** Analysis result from the analyze() function. */
export interface Analysis {
  id: string;
  summary: string;
  findings: string[];
  facts: string[];
  assumptions: string[];
  opinions: string[];
  unknowns: string[];
  recommendations: string[];
  confidence: Confidence;
  mode: ReasoningMode;
}

/** Comparison result from compare(). */
export interface Comparison {
  id: string;
  alternatives: Alternative[];
  dimensions: ComparisonDimension[];
  winner?: string;
  summary: string;
  confidence: Confidence;
}

/** A dimension used when comparing alternatives. */
export interface ComparisonDimension {
  name: string;
  scores: Record<string, number>;
  weight?: number;
}

/** Input context assembled from ecosystem sources. */
export interface ReasoningContext {
  goals: Goal[];
  constraints: Constraint[];
  evidence: Evidence[];
  mode?: ReasoningMode;
  metadata?: Record<string, unknown>;
}

/** Provider abstraction for future model integrations. */
export interface ReasoningProvider {
  name: string;
  analyze?(context: ReasoningContext): Promise<Analysis>;
  plan?(context: ReasoningContext): Promise<Plan>;
  critique?(target: Decision | Plan | Alternative, context: ReasoningContext): Promise<Critique>;
}

/** Validation result for decisions. */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/** Explanation of a reasoning output. */
export interface Explanation {
  subject: string;
  summary: string;
  facts: string[];
  assumptions: string[];
  reasoning: string[];
  confidence: Confidence;
}
