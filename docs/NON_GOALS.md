# Non-Goals

Explicit boundaries for the reasoning repository. If a feature belongs here, it does not belong in reasoning.

## Reasoning Does NOT

### Execute Work

Reasoning produces plans and decisions. The **orchestrator** executes them. Reasoning never calls APIs, runs commands, or triggers side effects.

### Store Information

Reasoning consumes context and produces outputs. The **memory** system stores information. Reasoning has no database, cache, or persistence layer.

### Replace AI Models

Reasoning is not an LLM wrapper. It provides structured reasoning logic that can optionally be augmented by models via `ReasoningProvider`. The default engine works without any AI model.

### Provide a Chat UI

Reasoning is a library, not an interface. Chat UIs belong in client applications or the orchestrator.

### Manage Projects

Reasoning does not track tasks, deadlines, or project state. That is the workbench or project manager's role.

### Schedule Work

Reasoning does not cron, queue, or schedule. The orchestrator handles timing and execution order.

### Search or Retrieve

Reasoning does not query search engines or memory stores. Upstream systems assemble `ReasoningContext` and pass it in.

### Authenticate or Authorize

Identity and access control belong to the **identity** system. Reasoning trusts the context it receives.

### Define Contracts

API contracts and schemas belong to the **contracts** repository. Reasoning consumes typed inputs but does not define ecosystem interfaces.

### Emit Events

Event publishing belongs to the **events** system. Reasoning returns values; callers decide what to emit.

## What Reasoning DOES

| Capability | Function |
|------------|----------|
| Analyze situations | `analyze()` |
| Create plans | `plan()` |
| Critique outputs | `critique()` |
| Compare alternatives | `compare()` |
| Rank options | `rank()` |
| Recommend actions | `recommend()` |
| Explain reasoning | `explain()` |
| Estimate confidence | `estimateConfidence()` |
| Validate decisions | `validateDecision()` |

## Boundary Test

Ask: "Does this think, or does this act?"

- **Thinks** → belongs in reasoning
- **Acts** → belongs elsewhere
