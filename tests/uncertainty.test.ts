import { describe, it, expect } from "vitest";
import {
  estimateConfidence,
  uncertaintyLabel,
  identifyUncertaintyGaps,
  validateDecision,
  decide,
  type ReasoningContext,
  type Alternative,
} from "../src/index.js";

const evidence = [
  { id: "e1", content: "Verified metric", category: "fact" as const, confidence: 0.95, weight: 2 },
  { id: "e2", content: "Team estimate", category: "assumption" as const, confidence: 0.5 },
  { id: "e3", content: "Market response", category: "unknown" as const },
];

describe("estimateConfidence", () => {
  it("returns moderate confidence for mixed evidence", () => {
    const confidence = estimateConfidence(evidence);
    expect(confidence).toBeGreaterThan(0.2);
    expect(confidence).toBeLessThan(0.9);
  });

  it("returns low confidence for empty evidence", () => {
    const confidence = estimateConfidence([]);
    expect(confidence).toBeLessThan(0.5);
  });
});

describe("uncertaintyLabel", () => {
  it("maps confidence to labels", () => {
    expect(uncertaintyLabel(0.9)).toBe("high");
    expect(uncertaintyLabel(0.7)).toBe("moderate");
    expect(uncertaintyLabel(0.5)).toBe("low");
    expect(uncertaintyLabel(0.2)).toBe("very-low");
  });
});

describe("identifyUncertaintyGaps", () => {
  it("identifies unknowns and low fact ratio", () => {
    const gaps = identifyUncertaintyGaps(evidence);
    expect(gaps.some((g) => g.includes("Unknown"))).toBe(true);
  });
});

describe("validateDecision", () => {
  const context: ReasoningContext = {
    goals: [{ id: "g1", description: "Test" }],
    constraints: [{ id: "c1", description: "Must be secure", type: "hard" }],
    evidence,
  };

  const alternatives: Alternative[] = [
    { id: "a1", label: "Secure option", description: "Meets requirements", score: 0.9 },
  ];

  it("validates a well-formed decision", () => {
    const decision = decide(context, alternatives);
    const result = validateDecision(decision, context.constraints);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects decision with invalid confidence", () => {
    const decision = decide(context, alternatives);
    decision.confidence = 1.5;

    const result = validateDecision(decision);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("confidence"))).toBe(true);
  });

  it("warns on low confidence", () => {
    const decision = decide({ ...context, evidence: [] }, alternatives);
    decision.confidence = 0.2;

    const result = validateDecision(decision);
    expect(result.warnings.some((w) => w.includes("low confidence"))).toBe(true);
  });
});
