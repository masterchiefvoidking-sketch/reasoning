import type { Alternative, Comparison, ComparisonDimension } from "./types.js";
import { estimateConfidence } from "./uncertainty.js";
import { generateId } from "./utils.js";

export interface CompareOptions {
  dimensions?: string[];
  weights?: Record<string, number>;
}

/**
 * Compare alternatives across weighted dimensions.
 */
export function compare(
  alternatives: Alternative[],
  options?: CompareOptions
): Comparison {
  if (alternatives.length < 2) {
    return {
      id: generateId("comparison"),
      alternatives,
      dimensions: [],
      summary: "Insufficient alternatives for comparison (need at least 2).",
      confidence: 0.2,
    };
  }

  const dimensionNames =
    options?.dimensions ?? inferDimensions(alternatives);

  const dimensions: ComparisonDimension[] = dimensionNames.map((name) => ({
    name,
    scores: scoreDimension(alternatives, name),
    weight: options?.weights?.[name] ?? 1,
  }));

  const totals = computeTotals(alternatives, dimensions);
  const winner = findWinner(totals);
  const summary = buildComparisonSummary(alternatives, dimensions, winner);

  const avgConfidence =
    alternatives.reduce((sum, a) => sum + (a.confidence ?? 0.5), 0) /
    alternatives.length;

  return {
    id: generateId("comparison"),
    alternatives,
    dimensions,
    winner,
    summary,
    confidence: estimateConfidence([], {
      factorOverrides: { evidenceWeight: avgConfidence },
    }),
  };
}

function inferDimensions(alternatives: Alternative[]): string[] {
  const dimensions = new Set<string>(["overall"]);

  for (const alt of alternatives) {
    if (alt.pros && alt.pros.length > 0) dimensions.add("benefits");
    if (alt.cons && alt.cons.length > 0) dimensions.add("drawbacks");
    if (alt.score !== undefined) dimensions.add("score");
  }

  return Array.from(dimensions);
}

function scoreDimension(
  alternatives: Alternative[],
  dimension: string
): Record<string, number> {
  const scores: Record<string, number> = {};

  for (const alt of alternatives) {
    switch (dimension) {
      case "benefits":
        scores[alt.id] = alt.pros?.length ?? 0;
        break;
      case "drawbacks":
        scores[alt.id] = -(alt.cons?.length ?? 0);
        break;
      case "score":
        scores[alt.id] = alt.score ?? 0.5;
        break;
      default:
        scores[alt.id] =
          (alt.pros?.length ?? 0) - (alt.cons?.length ?? 0) + (alt.score ?? 0.5);
    }
  }

  return scores;
}

function computeTotals(
  alternatives: Alternative[],
  dimensions: ComparisonDimension[]
): Record<string, number> {
  const totals: Record<string, number> = {};

  for (const alt of alternatives) {
    totals[alt.id] = 0;
  }

  for (const dim of dimensions) {
    const weight = dim.weight ?? 1;
    for (const alt of alternatives) {
      totals[alt.id] += (dim.scores[alt.id] ?? 0) * weight;
    }
  }

  return totals;
}

function findWinner(totals: Record<string, number>): string | undefined {
  const entries = Object.entries(totals);
  if (entries.length === 0) return undefined;

  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

function buildComparisonSummary(
  alternatives: Alternative[],
  dimensions: ComparisonDimension[],
  winnerId?: string
): string {
  const winner = alternatives.find((a) => a.id === winnerId);
  const dimCount = dimensions.length;

  if (winner) {
    return `Compared ${alternatives.length} alternatives across ${dimCount} dimension(s). Leading option: "${winner.label}".`;
  }

  return `Compared ${alternatives.length} alternatives across ${dimCount} dimension(s). No clear winner.`;
}
