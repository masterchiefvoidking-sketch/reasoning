# Reasoning Model

## Overview

The reasoning model defines how the engine transforms a `ReasoningContext` into structured outputs. Reasoning is **deterministic by default** — it applies rules and heuristics to evidence without requiring an LLM.

## Input: ReasoningContext

```typescript
interface ReasoningContext {
  goals: Goal[];
  constraints: Constraint[];
  evidence: Evidence[];
  mode?: ReasoningMode;
  metadata?: Record<string, unknown>;
}
```

Context is assembled by upstream systems (orchestrator, memory, search) and passed to reasoning. Reasoning does not fetch or store context itself.

## Output Types

| Function | Output | Purpose |
|----------|--------|---------|
| `analyze()` | `Analysis` | Structured findings with epistemic separation |
| `plan()` | `Plan` | Ordered steps toward a goal |
| `critique()` | `Critique` | Strengths, weaknesses, suggestions |
| `compare()` | `Comparison` | Multi-dimensional alternative evaluation |
| `rank()` | `Alternative[]` | Ordered alternatives |
| `recommend()` | `Recommendation` | Top choice with rationale |
| `decide()` | `Decision` | Commitment to a chosen alternative |
| `explain()` | `Explanation` | Human-readable reasoning chain |

## Epistemic Categories

Every piece of evidence carries a category:

| Category | Meaning | Example |
|----------|---------|---------|
| `fact` | Verified information | "API latency is 45ms p99" |
| `assumption` | Unverified belief | "Traffic will grow 20% annually" |
| `opinion` | Subjective judgment | "Option A feels more maintainable" |
| `unknown` | Acknowledged gap | "Vendor pricing after year one" |
| `recommendation` | Suggested action | "Run a load test before deciding" |

Reasoning never conflates these categories in output.

## Reasoning Modes

Modes shape the focus of analysis but share the same epistemic framework:

- **analysis** — Understand current state
- **planning** — Sequence actions toward goals
- **comparison** — Evaluate trade-offs between alternatives
- **critique** — Stress-test existing outputs
- **prioritization** — Order by importance or score
- **brainstorming** — Explore option space (future: provider-assisted)
- **trade-off-evaluation** — Weight competing dimensions
- **risk-assessment** — Surface risks from unknowns and constraints

## Confidence

Every major output includes a `confidence` field (0–1). Confidence is derived from:

1. Evidence quality (individual item confidence × weight)
2. Fact-to-total ratio (more facts → higher confidence)
3. Unknown and assumption penalties

See [UNCERTAINTY.md](UNCERTAINTY.md) for details.

## Provider Integration

The default engine is rule-based. Future providers (LLM, specialized models) implement `ReasoningProvider` and can augment or replace specific functions. See [MODEL_ABSTRACTION.md](MODEL_ABSTRACTION.md).

## Principles

1. **Separation of concerns** — Reasoning thinks; orchestrator acts
2. **Epistemic honesty** — Always distinguish facts from assumptions
3. **Confidence transparency** — Expose uncertainty, never hide it
4. **Model agnosticism** — No dependency on any single AI provider
