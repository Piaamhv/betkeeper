import { defineTool } from "eve/tools";
import { z } from "zod";
import { CLOSE_ACTIONS } from "../lib/types.ts";
import { getBet, nowIso, upsertBet } from "../lib/store.ts";
import { toIsoReviewAt } from "../lib/schedule-time.ts";
import { cancelBetReview, scheduleBetReview } from "../lib/reviews.ts";

export default defineTool({
  description:
    "Close out a scored bet: continue watching it, iterate with a new review date, or kill the work. Killing requires explicit human approval.",
  inputSchema: z.object({
    idOrTitle: z.string().min(1),
    action: z.enum(CLOSE_ACTIONS),
    note: z.string().max(2000).optional(),
    newHypothesis: z.string().max(2000).optional(),
    newThreshold: z.string().max(80).optional(),
    newThresholdValue: z.number().optional(),
    newReviewAt: z
      .string()
      .optional()
      .describe("Required when action is iterate. YYYY-MM-DD or ISO timestamp."),
  }),
  approval: {
    request: ({ toolInput }) =>
      toolInput?.action === "kill" ? "user-approval" : "not-applicable",
    prompt: ({ input }) =>
      `Kill bet "${input.idOrTitle}"? This marks the work as stopped. It does not change any production system by itself.`,
  },
  async execute({ idOrTitle, action, note, newHypothesis, newThreshold, newThresholdValue, newReviewAt }) {
    const bet = await getBet(idOrTitle);
    if (!bet) {
      return { ok: false, error: `No bet matched "${idOrTitle}".` };
    }
    const now = nowIso();
    if (note) {
      bet.evidence.push({ at: now, note: note.trim() });
    }
    if (action === "kill") {
      await cancelBetReview(bet.scheduleName);
      bet.status = "killed";
      bet.scheduleName = undefined;
      bet.updatedAt = now;
      await upsertBet(bet);
      return { ok: true, bet, message: "Bet killed after human approval." };
    }
    if (action === "continue") {
      bet.status = bet.verdict?.result === "missed" ? "iterating" : "open";
      bet.updatedAt = now;
      await upsertBet(bet);
      return { ok: true, bet, message: "Bet stays open. No new review was scheduled." };
    }
    if (!newReviewAt) {
      return { ok: false, error: "iterate requires newReviewAt." };
    }
    await cancelBetReview(bet.scheduleName);
    if (newHypothesis) bet.hypothesis = newHypothesis.trim();
    if (newThreshold) bet.threshold = newThreshold.trim();
    if (newThresholdValue !== undefined) bet.thresholdValue = newThresholdValue;
    bet.reviewAt = toIsoReviewAt(newReviewAt, bet.timezone);
    bet.status = "iterating";
    bet.updatedAt = now;
    const scheduleName = await scheduleBetReview(bet);
    bet.scheduleName = scheduleName;
    await upsertBet(bet);
    return {
      ok: true,
      bet,
      scheduleCreated: Boolean(scheduleName),
      message: "Bet updated and a new review was scheduled.",
    };
  },
});
