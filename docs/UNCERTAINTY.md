# Uncertainty

## Overview

Reasoning exposes confidence on every major output. Uncertainty is a feature, not a bug — it tells downstream systems how much to trust a conclusion.

## Confidence Type

```typescript
type Confidence = number; // 0.0 to 1.0
```

## Estimation

`estimateConfidence(evidence, options?)` computes confidence from:

| Factor | Weight | Description |
|--------|--------|-------------|
| Evidence quality | 0.5 | Weighted average of item confidence |
| Completeness | 0.3 | Ratio of facts to total evidence |
| Base offset | 0.2 | Minimum floor for any reasoning |
| Unknown penalty | −0.05 each | Per unknown evidence item |
| Assumption penalty | −0.02 each | Per assumption evidence item |

```typescript
import { estimateConfidence, uncertaintyLabel } from "reasoning";

const confidence = estimateConfidence(evidence);
const label = uncertaintyLabel(confidence);
// "high" | "moderate" | "low" | "very-low"
```

## Labels

| Confidence | Label | Guidance |
|------------|-------|----------|
| ≥ 0.85 | high | Safe to act on |
| ≥ 0.65 | moderate | Act with monitoring |
| ≥ 0.40 | low | Gather more evidence |
| < 0.40 | very-low | Defer decision |

## Uncertainty Gaps

`identifyUncertaintyGaps(evidence)` returns specific gaps:

- Individual unknown items
- Low fact ratio (< 30% facts)
- Evidence items with confidence < 0.4

## Output Confidence

Every `Analysis`, `Decision`, `Plan`, `Critique`, and `Recommendation` includes a `confidence` field computed at generation time.

## Principles

1. **Never default to high confidence** — empty evidence yields ~0.3
2. **Penalize unknowns** — more unknowns = lower confidence
3. **Reward facts** — higher fact ratio increases confidence
4. **Expose, don't hide** — confidence is always present on outputs

## Future: Probabilistic Models

Future provider integrations may supply Bayesian or probabilistic confidence estimates. The `Confidence` type and `estimateConfidence()` interface remain stable regardless of backend.
