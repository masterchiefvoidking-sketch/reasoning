import { describe, it, expect } from "vitest";
import { plan, type ReasoningContext } from "../src/index.js";

const context: ReasoningContext = {
  goals: [
    {
      id: "g1",
      description: "Launch MVP by Q3",
      successCriteria: ["Core features complete", "Beta users onboarded"],
    },
  ],
  constraints: [
    { id: "c1", description: "Team of 3 engineers", type: "hard" },
  ],
  evidence: [
    { id: "e1", content: "MVP scope is defined", category: "fact", confidence: 0.8 },
    { id: "e2", content: "Third-party API availability", category: "unknown" },
  ],
  mode: "planning",
};

describe("plan", () => {
  it("creates ordered steps from goal and context", () => {
    const result = plan(context);

    expect(result.id).toMatch(/^plan_/);
    expect(result.goal.id).toBe("g1");
    expect(result.steps.length).toBeGreaterThan(2);
    expect(result.steps[0].order).toBe(1);

    const orders = result.steps.map((s) => s.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  it("includes risks from unknowns and constraints", () => {
    const result = plan(context);

    expect(result.risks.length).toBeGreaterThan(0);
    expect(result.assumptions).toBeDefined();
    expect(result.confidence).toBeGreaterThan(0);
  });

  it("chains step dependencies", () => {
    const result = plan(context);
    const stepsWithDeps = result.steps.filter((s) => s.dependencies && s.dependencies.length > 0);
    expect(stepsWithDeps.length).toBeGreaterThan(0);
  });
});
