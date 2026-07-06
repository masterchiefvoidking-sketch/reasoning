# Model Abstraction

## Overview

Reasoning is model-agnostic. The default engine uses deterministic rules and heuristics. Future AI providers integrate via a stable interface without changing the public API.

## ReasoningProvider Interface

```typescript
interface ReasoningProvider {
  name: string;
  analyze?(context: ReasoningContext): Promise<Analysis>;
  plan?(context: ReasoningContext): Promise<Plan>;
  critique?(
    target: Decision | Plan | Alternative,
    context: ReasoningContext
  ): Promise<Critique>;
}
```

Providers implement only the functions they support. Unimplemented functions fall back to the default engine.

## Provider Types (Future)

| Provider | Role |
|----------|------|
| `default` | Rule-based heuristics (built-in) |
| `llm` | Large language model augmentation |
| `specialist` | Domain-specific reasoning models |
| `ensemble` | Combines multiple providers |

## Integration Pattern

```typescript
// Future usage pattern (not yet implemented)
const provider: ReasoningProvider = {
  name: "llm-gpt",
  async analyze(context) {
    // Call external model, return Analysis
  },
};

// Orchestrator selects provider based on task complexity
```

## Design Constraints

1. **Providers receive context, return typed outputs** — no raw text
2. **Epistemic separation is mandatory** — providers must classify output
3. **Confidence is required** — providers must estimate or defer to `estimateConfidence()`
4. **Providers do not execute** — they only reason
5. **Providers do not store** — context comes from upstream, results go downstream

## Fallback Strategy

```
Request → Provider available?
              │
         Yes ─┤─► Provider function exists?
              │         │
              │    Yes ─┤─► Use provider
              │         │
              │    No ──┤─► Use default engine
              │
         No ──┤─► Use default engine
```

## Why Model Agnostic

- No vendor lock-in
- Rule-based reasoning works offline
- LLM augmentation is optional, not required
- Different tasks may need different providers
- Ecosystem evolves independently of AI model releases

## Current Status

Generation 2 ships with the **default rule-based provider** only. The `ReasoningProvider` interface is defined in `types.ts` for future integration.
