import { defineTool } from "eve/tools";
import { z } from "zod";
import { VERDICTS } from "../lib/types.ts";
import { getBet, nowIso, upsertBet } from "../lib/store.ts";
import { autoVerdict, describeThreshold, latestNumericEvidence } from "../lib/scoring.ts";

export default defineTool({
  description:
    "Score a bet as kept, missed, or inconclusive. If a numeric threshold and observed value exist, the tool scores automatically. Does not kill or reschedule the bet.",
  inputSchema: z.object({
    idOrTitle: z.string().min(1),
    observedValue: z
      .number()
      .optional()
      .describe("Metric value at review time. Optional if evidence already includes a number."),
    note: z.string().max(2000).optional(),
    result: z
      .enum(VERDICTS)
      .optional()
      .describe("Required when the metric is not numeric. Ignored when automatic scoring can run."),
    rationale: z.string().min(4).max(2000),
  }),
  async execute({ idOrTitle, observedValue, note, result, rationale }) {
    const bet = await getBet(idOrTitle);
    if (!bet) {
      return { ok: false, error: `No bet matched "${idOrTitle}".` };
    }
    const value = observedValue ?? latestNumericEvidence(bet);
    if (observedValue !== undefined || note) {
      bet.evidence.push({
        at: nowIso(),
        note: (note ?? "Scored during review.").trim(),
        value: observedValue,
      });
    }
    const automatic = autoVerdict(bet.direction, bet.thresholdValue, value);
    const verdictResult = automatic ?? result;
    if (!verdictResult) {
      return {
        ok: false,
        error:
          "Cannot score automatically because no numeric threshold/value is available. Pass result: kept | missed | inconclusive.",
        successLine: describeThreshold(bet),
      };
    }
    if (automatic && result && result !== automatic) {
      return {
        ok: false,
        error: `Automatic score is "${automatic}" based on observed ${value} vs threshold ${bet.thresholdValue}. Pass no result to accept it, or record more evidence first.`,
        automatic,
      };
    }
    const now = nowIso();
    bet.verdict = {
      at: now,
      result: verdictResult,
      rationale: rationale.trim(),
      observedValue: value,
    };
    bet.status = verdictResult;
    bet.updatedAt = now;
    await upsertBet(bet);
    return {
      ok: true,
      bet,
      scoredBy: automatic ? "threshold" : "manual",
      successLine: describeThreshold(bet),
      nextStep:
        "Ask the owner whether to continue, iterate (new threshold or date), or kill the work. Use close_bet. Killing requires human approval.",
    };
  },
});
