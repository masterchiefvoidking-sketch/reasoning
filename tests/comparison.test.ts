import { describe, it, expect } from "vitest";
import { compare, type Alternative } from "../src/index.js";

const alternatives: Alternative[] = [
  {
    id: "a1",
    label: "Cloud A",
    description: "AWS",
    pros: ["Ecosystem", "Reliability"],
    cons: ["Cost"],
    score: 0.8,
    confidence: 0.9,
  },
  {
    id: "a2",
    label: "Cloud B",
    description: "GCP",
    pros: ["ML tools"],
    cons: ["Smaller ecosystem"],
    score: 0.75,
    confidence: 0.85,
  },
];

describe("compare", () => {
  it("compares alternatives across dimensions", () => {
    const result = compare(alternatives);

    expect(result.id).toMatch(/^comparison_/);
    expect(result.alternatives).toHaveLength(2);
    expect(result.dimensions.length).toBeGreaterThan(0);
    expect(result.winner).toBeDefined();
    expect(result.summary).toContain("Compared 2 alternatives");
    expect(result.confidence).toBeGreaterThan(0);
  });

  it("handles insufficient alternatives gracefully", () => {
    const result = compare([alternatives[0]]);

    expect(result.dimensions).toHaveLength(0);
    expect(result.confidence).toBe(0.2);
    expect(result.summary).toContain("Insufficient");
  });

  it("supports custom dimensions and weights", () => {
    const result = compare(alternatives, {
      dimensions: ["score", "benefits"],
      weights: { score: 2, benefits: 1 },
    });

    expect(result.dimensions).toHaveLength(2);
    expect(result.dimensions[0].weight).toBe(2);
  });
});
