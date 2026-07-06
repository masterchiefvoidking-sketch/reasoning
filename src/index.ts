// Core types
export type {
  Alternative,
  Analysis,
  Comparison,
  ComparisonDimension,
  Confidence,
  Constraint,
  Critique,
  Decision,
  EpistemicCategory,
  Evidence,
  Explanation,
  Goal,
  Plan,
  PlanStep,
  ReasoningContext,
  ReasoningMode,
  ReasoningProvider,
  Recommendation,
  ValidationResult,
} from "./types.js";

// Core functions
export {
  analyze,
  decide,
  explain,
  plan,
  critique,
  compare,
  rank,
  recommend,
  type CompareOptions,
} from "./reasoner.js";

export { estimateConfidence, identifyUncertaintyGaps, uncertaintyLabel } from "./uncertainty.js";
export { validateDecision } from "./validate.js";

// Utilities
export {
  averageEvidenceConfidence,
  clampConfidence,
  extractByCategory,
  generateId,
} from "./utils.js";

export {
  normalizeEvidence,
  filterByConfidence,
  mergeEvidence,
  summarizeEvidence,
} from "./evidence.js";
