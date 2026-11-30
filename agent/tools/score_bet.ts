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
    if (observedValue !== undefined || note) {
      bet.evidence.push({
        at: nowIso(),
        note: (note ?? "Evidence recorded during scoring.").trim(),
        value: observedValue,
      });
      bet.updatedAt = nowIso();
      await upsertBet(bet);
    }
    const value = observedValue ?? latestNumericEvidence(bet);
    const automatic = autoVerdict(bet.direction, bet.thresholdValue, value);
    const verdictResult = automatic ?? result;
    if (!verdictResult) {
      return {
        ok: false,
        evidenceSaved: Boolean(observedValue !== undefined || note),
        error:
          "Evidence was saved, but the bet cannot be scored automatically because no numeric threshold/value is available. Pass result: kept | missed | inconclusive.",
        successLine: describeThreshold(bet),
      };
    }
    if (automatic && result && result !== automatic) {
      return {
        ok: false,
        evidenceSaved: true,
        error: `Automatic threshold comparison is "${automatic}" based on observed ${value} vs threshold ${bet.thresholdValue}. That comparison is not a causal proof. Pass no result to accept it, or add more evidence and score again.`,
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
        "This verdict is a threshold comparison (or the owner's stated result), not proof that the change caused the metric move. Ask whether to continue, iterate, or kill. Use close_bet. Killing requires human approval.",
    };
  },
});
