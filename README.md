# Reasoning

The canonical reasoning system for the personal digital ecosystem.

**Reasoning transforms information into decisions.**

It analyzes. Plans. Critiques. Compares. Ranks. Explains.

It does **not** execute work. It does **not** remember information. It does **not** replace AI models.

## Mission

A model-agnostic reasoning engine that combines memory, search, documents, structured facts, user goals, constraints, and evidence into useful decisions.

## What This Repository Is

A **Core System** that:

**Consumes:** memory, search, identity, contracts, events, orchestrator

**Produces:** plans, decisions, analyses, critiques, rankings, recommendations

## What This Repository Is Not

- An LLM wrapper
- Chat UI
- Memory or storage
- Automation, project manager, or scheduler
- Workbench

**Reasoning thinks. Others act.**

## Quick Start

```bash
npm install
npm test
npm run build
```

## Core API

```typescript
import {
  analyze,
  plan,
  critique,
  compare,
  rank,
  recommend,
  explain,
  decide,
  estimateConfidence,
  validateDecision,
} from "reasoning";

const context = {
  goals: [{ id: "g1", description: "Choose deployment strategy" }],
  constraints: [{ id: "c1", description: "Zero downtime required", type: "hard" }],
  evidence: [
    { id: "e1", content: "Current uptime is 99.9%", category: "fact", confidence: 0.9 },
  ],
  mode: "analysis",
};

const analysis = analyze(context);
const decision = decide(context, alternatives);
const confidence = estimateConfidence(context.evidence);
```

## Reasoning Modes

| Mode | Purpose |
|------|---------|
| Analysis | Understand a situation from evidence |
| Planning | Produce structured steps toward a goal |
| Comparison | Evaluate alternatives across dimensions |
| Critique | Identify strengths, weaknesses, suggestions |
| Prioritization | Rank options by computed score |
| Brainstorming | Generate and evaluate alternatives |
| Trade-off Evaluation | Weigh competing concerns |
| Risk Assessment | Surface risks from unknowns and constraints |

## Epistemic Separation

Every output separates:

- **Facts** — verified information
- **Assumptions** — unverified beliefs
- **Opinions** — subjective judgments
- **Unknowns** — gaps in knowledge
- **Recommendations** — suggested actions

## Architecture

```
src/
  reasoner.ts    — analyze, decide, explain (orchestration)
  planner.ts     — plan()
  critic.ts      — critique()
  comparison.ts  — compare()
  ranking.ts     — rank(), recommend()
  evidence.ts    — evidence normalization and merging
  uncertainty.ts — estimateConfidence()
  validate.ts    — validateDecision()
  types.ts       — core type definitions
  index.ts       — public API
```

## Documentation

- [REASONING_MODEL.md](docs/REASONING_MODEL.md) — How reasoning works
- [DECISION_MODEL.md](docs/DECISION_MODEL.md) — Decision structure
- [PLANNING_MODEL.md](docs/PLANNING_MODEL.md) — Planning structure
- [CRITIQUE_MODEL.md](docs/CRITIQUE_MODEL.md) — Critique structure
- [EVIDENCE_MODEL.md](docs/EVIDENCE_MODEL.md) — Evidence handling
- [UNCERTAINTY.md](docs/UNCERTAINTY.md) — Confidence and uncertainty
- [MODEL_ABSTRACTION.md](docs/MODEL_ABSTRACTION.md) — Provider abstraction
- [NON_GOALS.md](docs/NON_GOALS.md) — Explicit boundaries
- [DECISIONS.md](docs/DECISIONS.md) — Architecture decision records

## License

MIT
