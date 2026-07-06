# Planning Model

## Overview

A `Plan` is an ordered sequence of steps toward a `Goal`, with explicit constraints, assumptions, and risks.

## Structure

```typescript
interface Plan {
  id: string;
  goal: Goal;
  steps: PlanStep[];
  constraints: Constraint[];
  assumptions: string[];
  risks: string[];
  confidence: Confidence;
}

interface PlanStep {
  id: string;
  description: string;
  order: number;
  dependencies?: string[];
  estimatedEffort?: string;
}
```

## Plan Generation

`plan(context)` produces steps automatically:

1. **Clarify objective** — Restate the primary goal
2. **Gather evidence** — Validate available information
3. **Evaluate constraints** — Check hard/soft limits (if constraints exist)
4. **Address success criteria** — One step per criterion
5. **Synthesize decision** — Final integration step

Steps chain via `dependencies` — each step depends on the previous.

## Goals

```typescript
interface Goal {
  id: string;
  description: string;
  priority?: number;
  successCriteria?: string[];
}
```

Success criteria become dedicated plan steps, ensuring the plan addresses measurable outcomes.

## Risks

Risks are derived from:

- Unknown evidence items
- Hard constraints that may limit options
- Insufficient evidence (< 3 items)

Plans expose risks but do not mitigate them — that is the orchestrator's job.

## Confidence

Plan confidence reflects evidence quality and assumption count. A plan with many unknowns will have lower confidence, signaling that replanning may be needed as evidence arrives.

## Planning vs. Execution

| Planning (reasoning) | Execution (orchestrator) |
|---------------------|-------------------------|
| Produces step sequence | Runs steps |
| Identifies risks | Mitigates risks |
| Estimates effort (optional) | Tracks actual effort |
| Sets dependencies | Resolves dependency order |

## Example

```typescript
const plan = plan({
  goals: [{
    id: "g1",
    description: "Migrate to new auth system",
    successCriteria: ["Zero downtime", "All users migrated"],
  }],
  constraints: [
    { id: "c1", description: "Maintain backward compatibility", type: "hard" },
  ],
  evidence: [
    { id: "e1", content: "Current auth handles 50k users", category: "fact" },
  ],
  mode: "planning",
});
```
