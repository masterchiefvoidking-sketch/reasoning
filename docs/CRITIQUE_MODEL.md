# Critique Model

## Overview

A `Critique` stress-tests a decision, plan, or alternative by identifying strengths, weaknesses, and improvement suggestions.

## Structure

```typescript
interface Critique {
  id: string;
  targetId: string;
  targetType: "decision" | "plan" | "alternative";
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  facts: string[];
  assumptions: string[];
  opinions: string[];
  unknowns: string[];
  confidence: Confidence;
}
```

## Critique Targets

| Target | When to Use |
|--------|-------------|
| `Decision` | Before committing to action |
| `Plan` | Before execution begins |
| `Alternative` | During option evaluation |

## Evaluation Criteria

### Strengths

- High output confidence (≥ 0.7)
- Grounded in facts
- Structured approach (plans with clear steps)
- Substantial factual evidence in context

### Weaknesses

- Unresolved unknowns
- Low confidence (< 0.5)
- Heavy assumption reliance (> 3)
- Significant unknowns in context

### Suggestions

Generated from weaknesses:

- Resolve unknowns before committing
- Gather additional evidence for low confidence
- Re-validate against hard constraints
- Consider alternatives for robustness

## Epistemic Separation in Critiques

Critiques carry their own epistemic fields (`facts`, `assumptions`, `opinions`, `unknowns`) drawn from the reasoning context, not from the target. This ensures the critique's grounding is explicit.

## Usage Pattern

```typescript
const decision = decide(context, alternatives);
const review = critique(decision, context);

if (review.weaknesses.length > review.strengths.length) {
  // Consider revising decision or gathering more evidence
}
```

## Critique vs. Comparison

| Critique | Comparison |
|----------|------------|
| Evaluates one target | Evaluates multiple alternatives |
| Qualitative strengths/weaknesses | Quantitative dimension scores |
| Suggests improvements | Identifies a winner |

Use critique after comparison to validate the leading alternative.
