import { defineDynamicSchedules } from "eve/schedules";
import { z } from "zod";
import { getBet, markDueAndOverdue, nowIso, upsertBet } from "../lib/store.ts";

export default defineDynamicSchedules({
  id: "bet-reviews",
  description:
    "One-time review reminders for product bets. Managed by Betkeeper tools, not called directly.",
  // The model uses create_bet / close_bet instead of raw schedule tools.
  tool: false,
  inputSchema: z
    .object({
      betId: z.string().min(1),
      title: z.string().min(1),
    })
    .strict(),
  async auth() {
    // Single-user demo agent: keep the original creator's access.
    return { attributes: {} };
  },
  async run({ payload }) {
    const bet = await getBet(payload.betId);
    if (!bet) {
      // The payload is the durable copy if the JSON store was reset (e.g. Vercel /tmp).
      await upsertBet({
        id: payload.betId,
        title: payload.title,
        hypothesis: "Restored from review schedule; ask the owner to confirm details.",
        metric: "unknown",
        direction: "reach",
        threshold: "unknown",
        killCriterion: "unknown",
        reviewAt: nowIso(),
        timezone: "Europe/Berlin",
        owner: "unknown",
        status: "due",
        evidence: [],
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });
      return;
    }
    if (bet.status === "open" || bet.status === "iterating") {
      bet.status = "due";
      bet.updatedAt = nowIso();
      await upsertBet(bet);
    }
    await markDueAndOverdue();
  },
});
