import type { Bet, BetDirection, VerdictResult } from "./types.ts";

/**
 * Compare an observed metric value to a numeric threshold.
 * Returns null when the tool cannot score automatically (no number).
 */
export function autoVerdict(
  direction: BetDirection,
  thresholdValue: number | undefined,
  observedValue: number | undefined,
): VerdictResult | null {
  if (thresholdValue === undefined || observedValue === undefined) {
    return null;
  }
  switch (direction) {
    case "increase":
    case "reach":
      return observedValue >= thresholdValue ? "kept" : "missed";
    case "decrease":
    case "stay_below":
      return observedValue <= thresholdValue ? "kept" : "missed";
    default: {
      const _exhaustive: never = direction;
      return _exhaustive;
    }
  }
}

export function describeThreshold(
  bet: Pick<Bet, "direction" | "threshold" | "metric">,
): string {
  switch (bet.direction) {
    case "increase":
      return `${bet.metric} increases to at least ${bet.threshold}`;
    case "decrease":
      return `${bet.metric} decreases to at most ${bet.threshold}`;
    case "reach":
      return `${bet.metric} reaches ${bet.threshold}`;
    case "stay_below":
      return `${bet.metric} stays at or below ${bet.threshold}`;
  }
}

export function latestNumericEvidence(bet: Bet): number | undefined {
  for (let i = bet.evidence.length - 1; i >= 0; i -= 1) {
    const value = bet.evidence[i]?.value;
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
  }
  return undefined;
}
