import type { Alternative, Recommendation, ReasoningContext } from "./types.js";
import { compare } from "./comparison.js";
import { estimateConfidence } from "./uncertainty.js";
import { extractByCategory, generateId } from "./utils.js";

/**
 * Rank alternatives by computed score.
 */
export function rank(alternatives: Alternative[]): Alternative[] {
  return [...alternatives].sort((a, b) => {
    const scoreA = computeRankScore(a);
    const scoreB = computeRankScore(b);
    return scoreB - scoreA;
  });
}

function computeRankScore(alternative: Alternative): number {
  const proScore = (alternative.pros?.length ?? 0) * 0.3;
  const conPenalty = (alternative.cons?.length ?? 0) * 0.2;
  const baseScore = alternative.score ?? 0.5;
  const confidenceBoost = (alternative.confidence ?? 0.5) * 0.2;

  return baseScore + proScore - conPenalty + confidenceBoost;
}

/**
 * Produce a recommendation from alternatives and context.
 */
export function recommend(
  alternatives: Alternative[],
  context: ReasoningContext
): Recommendation {
  const ranked = rank(alternatives);
  const comparison = compare(alternatives);
  const top = ranked[0];

  const facts = extractByCategory(context.evidence, "fact");
  const assumptions = extractByCategory(context.evidence, "assumption");
  const unknowns = extractByCategory(context.evidence, "unknown");

  const rationale = top
    ? `Recommended "${top.label}" based on ranking score ${computeRankScore(top).toFixed(2)}. ${comparison.summary}`
    : "No alternatives available for recommendation.";

  const confidence = estimateConfidence(context.evidence, {
    unknownCount: unknowns.length,
  });

  return {
    id: generateId("recommendation"),
    summary: top
      ? `Recommend: ${top.label}`
      : "No recommendation possible",
    alternatives: ranked,
    ranking: ranked.map((a) => a.id),
    rationale,
    facts,
    assumptions,
    unknowns,
    confidence,
  };
}
