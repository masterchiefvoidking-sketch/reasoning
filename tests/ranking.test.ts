import { describe, it, expect } from "vitest";
import {
  rank,
  recommend,
  type Alternative,
  type ReasoningContext,
} from "../src/index.js";

const alternatives: Alternative[] = [
  {
    id: "a1",
    label: "Option A",
    description: "Fast but expensive",
    pros: ["Fast", "Proven"],
    cons: ["Cost"],
    score: 0.7,
    confidence: 0.8,
  },
  {
    id: "a2",
    label: "Option B",
    description: "Balanced",
    pros: ["Balanced"],
    score: 0.85,
    confidence: 0.75,
  },
  {
    id: "a3",
    label: "Option C",
    description: "Cheap but slow",
    pros: ["Cheap"],
    cons: ["Slow", "Unproven"],
    score: 0.5,
    confidence: 0.6,
  },
];

const context: ReasoningContext = {
  goals: [{ id: "g1", description: "Select vendor" }],
  constraints: [],
  evidence: [
    { id: "e1", content: "Budget cap is $50k", category: "fact", confidence: 0.9 },
    { id: "e2", content: "Vendor B reliability", category: "unknown" },
  ],
};

describe("rank", () => {
  it("orders alternatives by computed score", () => {
    const ranked = rank(alternatives);

    expect(ranked).toHaveLength(3);
    expect(ranked[0].score).toBeGreaterThanOrEqual(ranked[1].score ?? 0);
  });
});

describe("recommend", () => {
  it("produces recommendation with ranking and rationale", () => {
    const result = recommend(alternatives, context);

    expect(result.id).toMatch(/^recommendation_/);
    expect(result.ranking).toHaveLength(3);
    expect(result.ranking[0]).toBe(result.alternatives[0].id);
    expect(result.facts).toHaveLength(1);
    expect(result.unknowns).toHaveLength(1);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.summary).toContain("Recommend");
  });
});
