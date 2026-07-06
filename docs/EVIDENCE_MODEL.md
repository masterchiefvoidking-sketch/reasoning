# Evidence Model

## Overview

Evidence is the atomic unit of information in reasoning. Every evidence item is classified by epistemic category and optionally weighted.

## Structure

```typescript
interface Evidence {
  id: string;
  content: string;
  category: EpistemicCategory;
  source?: string;
  weight?: number;
  confidence?: Confidence;
}
```

## Categories

| Category | Trust Level | Usage |
|----------|-------------|-------|
| `fact` | High | Ground truth for reasoning |
| `assumption` | Medium | Working hypotheses |
| `opinion` | Low | Subjective input |
| `unknown` | N/A | Explicit knowledge gaps |
| `recommendation` | Action | Suggested next steps |

## Evidence Sources

Evidence originates from ecosystem systems:

| Source | Typical Category |
|--------|-----------------|
| Memory | fact, assumption |
| Search | fact, unknown |
| Documents | fact |
| User input | opinion, assumption |
| Contracts | fact, constraint |
| Events | fact |

Reasoning consumes evidence — it does not create or persist it.

## Evidence Utilities

```typescript
import {
  normalizeEvidence,
  filterByConfidence,
  mergeEvidence,
  summarizeEvidence,
} from "reasoning";

const normalized = normalizeEvidence(rawEvidence);
const reliable = filterByConfidence(normalized, 0.6);
const merged = mergeEvidence(memoryEvidence, searchEvidence);
const composition = summarizeEvidence(merged);
// { fact: 5, assumption: 2, opinion: 1, unknown: 3, recommendation: 0 }
```

## Weighting

`weight` (default: 1) controls how much an evidence item influences confidence calculations. Higher weight = more influence.

## Confidence per Item

Individual `confidence` (0–1) on evidence items feeds into aggregate output confidence via weighted averaging.

## Rules

1. Never upgrade an `assumption` to a `fact` without external verification
2. Always classify new information — unclassified evidence is rejected
3. `unknown` is valuable — acknowledging gaps improves reasoning quality
4. Deduplicate by `id` when merging from multiple sources
