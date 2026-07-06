# Architecture Decisions

## ADR-001: Rule-Based Default Engine

**Status:** Accepted

**Context:** Reasoning must work without external AI dependencies.

**Decision:** Ship a deterministic rule-based engine as the default provider. LLM integration is optional via `ReasoningProvider`.

**Consequences:** Works offline and in tests without API keys. Complex reasoning may require future provider augmentation.

---

## ADR-002: Epistemic Category Separation

**Status:** Accepted

**Context:** Mixed fact/opinion/assumption outputs reduce decision quality.

**Decision:** Every evidence item and output field explicitly separates facts, assumptions, opinions, unknowns, and recommendations.

**Consequences:** Slightly more verbose outputs. Much higher trust and auditability.

---

## ADR-003: Confidence on All Outputs

**Status:** Accepted

**Context:** Downstream systems need to know when to act vs. gather more evidence.

**Decision:** All major output types include a `confidence` field (0–1).

**Consequences:** Callers must handle low-confidence outputs appropriately.

---

## ADR-004: No Persistence

**Status:** Accepted

**Context:** Reasoning is a pure function of context → output.

**Decision:** No database, file storage, or caching within this repository.

**Consequences:** Callers must persist outputs if needed. Reasoning remains stateless and testable.

---

## ADR-005: TypeScript with ESM

**Status:** Accepted

**Context:** Ecosystem standardization on TypeScript with Node.js ESM.

**Decision:** Use TypeScript, `"type": "module"`, NodeNext module resolution.

**Consequences:** Compatible with modern Node.js (≥20). Requires `.js` extensions in imports.

---

## ADR-006: Model-Agnostic Provider Interface

**Status:** Accepted

**Context:** AI landscape changes rapidly; ecosystem must not be locked to one vendor.

**Decision:** Define `ReasoningProvider` interface. Default engine implements logic directly; future providers implement the interface.

**Consequences:** Provider integration is deferred to future generations. Interface is stable for early adopters.

---

## ADR-007: Validation as Advisory

**Status:** Accepted

**Context:** Reasoning should flag problems but not block output generation.

**Decision:** `validateDecision()` returns errors and warnings but does not throw. Callers decide whether to act.

**Consequences:** Low-confidence decisions are still produced (with warnings). Orchestrator enforces policy.
