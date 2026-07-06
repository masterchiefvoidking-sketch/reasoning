import { describe, it, expect } from "vitest";
import {
  analyze,
  decide,
  explain,
  type ReasoningContext,
  type Alternative,
} from "../src/index.js";

const baseContext: ReasoningContext = {
  goals: [
    {
      id: "g1",
      description: "Choose a database for the new service",
      priority: 1,
      successCriteria: ["Low latency", "Horizontal scaling"],
    },
  ],
  constraints: [
    { id: "c1", description: "Must support PostgreSQL compatibility", type: "hard" },
    { id: "c2", description: "Prefer open source", type: "soft" },
  ],
  evidence: [
    { id: "e1", content: "Service handles 10k RPS", category: "fact", confidence: 0.9 },
    { id: "e2", content: "Team has Postgres experience", category: "fact", confidence: 0.85 },
    { id: "e3", content: "Budget is limited", category: "assumption", confidence: 0.6 },
    { id: "e4", content: "Future traffic growth rate", category: "unknown" },
  ],
  mode: "analysis",
};

describe("analyze", () => {
  it("produces structured analysis with epistemic separation", () => {
    const result = analyze(baseContext);

    expect(result.id).toMatch(/^analysis_/);
    expect(result.facts).toHaveLength(2);
    expect(result.assumptions).toHaveLength(1);
    expect(result.unknowns).toHaveLength(1);
    expect(result.findings.length).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
    expect(result.mode).toBe("analysis");
  });

  it("generates recommendations when none exist in evidence", () => {
    const result = analyze(baseContext);
    expect(result.recommendations.length).toBeGreaterThan(0);
  });
});

describe("decide", () => {
  const alternatives: Alternative[] = [
    {
      id: "a1",
      label: "PostgreSQL",
      description: "Relational database",
      pros: ["Mature", "Team experience"],
      cons: ["Scaling complexity"],
      score: 0.8,
      confidence: 0.85,
    },
    {
      id: "a2",
      label: "CockroachDB",
      description: "Distributed SQL",
      pros: ["Horizontal scaling"],
      cons: ["Less team experience"],
      score: 0.7,
      confidence: 0.7,
    },
  ];

  it("selects top-ranked alternative", () => {
    const decision = decide(baseContext, alternatives);

    expect(decision.chosen).toBeDefined();
    expect(decision.chosen!.id).toBe("a1");
    expect(decision.alternatives).toHaveLength(2);
    expect(decision.facts).toHaveLength(2);
  });
});

describe("explain", () => {
  it("explains an analysis with reasoning chain", () => {
    const analysis = analyze(baseContext);
    const explanation = explain(analysis, baseContext);

    expect(explanation.subject).toBe(analysis.id);
    expect(explanation.facts.length).toBeGreaterThan(0);
    expect(explanation.reasoning.length).toBeGreaterThan(0);
    expect(explanation.confidence).toBe(analysis.confidence);
  });
});
