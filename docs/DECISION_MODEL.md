# Decision Model

## Overview

A `Decision` represents a reasoned commitment to a course of action (or explicit deferral). Decisions are the primary output when reasoning must produce an actionable conclusion.

## Structure

```typescript
interface Decision {
  id: string;
  summary: string;
  chosen?: Alternative;
  alternatives: Alternative[];
  rationale: string;
  facts: string[];
  assumptions: string[];
  opinions: string[];
  unknowns: string[];
  recommendations: string[];
  confidence: Confidence;
  mode: ReasoningMode;
}
```

## Fields

| Field | Description |
|-------|-------------|
| `summary` | One-line decision statement |
| `chosen` | Selected alternative (if alternatives provided) |
| `alternatives` | All options considered, ranked |
| `rationale` | Why this decision was reached |
| `facts` | Facts that informed the decision |
| `assumptions` | Assumptions relied upon |
| `opinions` | Subjective inputs considered |
| `unknowns` | Gaps that may affect the decision |
| `recommendations` | Follow-up actions |
| `confidence` | Overall confidence (0–1) |
| `mode` | Reasoning mode used |

## Creating Decisions

```typescript
import { decide, validateDecision } from "reasoning";

const decision = decide(context, alternatives);
const validation = validateDecision(decision, context.constraints);

if (!validation.valid) {
  // Handle errors before acting on decision
}
```

## Validation

`validateDecision()` checks:

- Non-empty summary
- Confidence in valid range
- Chosen alternative present in alternatives list
- Hard constraint violations (when marked)
- Warnings for low confidence or high assumption count

Validation does not block output — it informs downstream systems whether the decision is safe to act on.

## Decision Lifecycle

```
Context + Alternatives
        │
        ▼
    analyze()
        │
        ▼
    rank() ──► choose top alternative
        │
        ▼
    Decision ──► validateDecision()
        │
        ▼
  Orchestrator acts (outside reasoning)
```

Reasoning produces the decision. The orchestrator executes it.

## When Not to Decide

If `confidence < 0.3` or `unknowns.length > facts.length`, validation warns that the decision may be premature. Downstream systems should gather more evidence before acting.
