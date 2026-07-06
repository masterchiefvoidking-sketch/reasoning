import type { Goal, Plan, PlanStep, ReasoningContext } from "./types.js";
import { estimateConfidence } from "./uncertainty.js";
import { extractByCategory, generateId } from "./utils.js";

/**
 * Create a structured plan from goals, constraints, and evidence.
 */
export function plan(context: ReasoningContext): Plan {
  const primaryGoal = context.goals[0] ?? {
    id: generateId("goal"),
    description: "Unspecified goal",
  };

  const steps = buildPlanSteps(primaryGoal, context);
  const assumptions = extractByCategory(context.evidence, "assumption");
  const risks = identifyRisks(context);

  const confidence = estimateConfidence(context.evidence, {
    assumptionCount: assumptions.length,
  });

  return {
    id: generateId("plan"),
    goal: primaryGoal,
    steps,
    constraints: context.constraints,
    assumptions,
    risks,
    confidence,
  };
}

function buildPlanSteps(goal: Goal, context: ReasoningContext): PlanStep[] {
  const steps: PlanStep[] = [];
  const criteria = goal.successCriteria ?? [];

  steps.push({
    id: generateId("step"),
    description: `Clarify objective: ${goal.description}`,
    order: 1,
  });

  steps.push({
    id: generateId("step"),
    description: "Gather and validate relevant evidence",
    order: 2,
    dependencies: [steps[0].id],
  });

  if (context.constraints.length > 0) {
    steps.push({
      id: generateId("step"),
      description: `Evaluate against ${context.constraints.length} constraint(s)`,
      order: 3,
      dependencies: [steps[1].id],
    });
  }

  let order = steps.length + 1;
  for (const criterion of criteria) {
    steps.push({
      id: generateId("step"),
      description: `Address success criterion: ${criterion}`,
      order,
      dependencies: [steps[steps.length - 1].id],
    });
    order++;
  }

  steps.push({
    id: generateId("step"),
    description: "Synthesize findings and produce decision",
    order,
    dependencies: [steps[steps.length - 1].id],
  });

  return steps;
}

function identifyRisks(context: ReasoningContext): string[] {
  const risks: string[] = [];
  const unknowns = extractByCategory(context.evidence, "unknown");

  for (const unknown of unknowns) {
    risks.push(`Uncertainty risk: ${unknown}`);
  }

  const hardConstraints = context.constraints.filter((c) => c.type === "hard");
  if (hardConstraints.length > 0) {
    risks.push(
      `${hardConstraints.length} hard constraint(s) may limit viable options.`
    );
  }

  if (context.evidence.length < 3) {
    risks.push("Limited evidence may lead to suboptimal planning.");
  }

  return risks;
}
