import { describe, it, expect } from "vitest";
import {
  critique,
  decide,
  type ReasoningContext,
  type Alternative,
} from "../src/index.js";

const context: ReasoningContext = {
  goals: [{ id: "g1", description: "Evaluate architecture" }],
  constraints: [],
  evidence: [
    { id: "e1", content: "Monolith is current state", category: "fact", confidence: 0.9 },
    { id: "e2", content: "Migration cost", category: "unknown" },
    { id: "e3", content: "Performance under load", category: "unknown" },
    { id: "e4", content: "Microservices improve scalability", category: "assumption" },
  ],
};

const alternatives: Alternative[] = [
  {
    id: "a1",
    label: "Stay monolithic",
    description: "Keep current architecture",
    score: 0.6,
    confidence: 0.4,
  },
];

describe("critique", () => {
  it("critiques a decision with strengths and weaknesses", () => {
    const decision = decide(context, alternatives);
    const result = critique(decision, context);

    expect(result.id).toMatch(/^critique_/);
    expect(result.targetId).toBe(decision.id);
    expect(result.targetType).toBe("decision");
    expect(result.strengths.length).toBeGreaterThan(0);
    expect(result.weaknesses.length).toBeGreaterThan(0);
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.facts).toHaveLength(1);
    expect(result.unknowns).toHaveLength(2);
  });

  it("critiques a low-confidence alternative", () => {
    const result = critique(alternatives[0], context);

    expect(result.targetType).toBe("alternative");
    expect(result.weaknesses.some((w) => w.includes("confidence"))).toBe(true);
  });
});
