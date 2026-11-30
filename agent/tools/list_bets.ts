import { defineTool } from "eve/tools";
import { z } from "zod";
import { BET_STATUSES } from "../lib/types.ts";
import { listBets } from "../lib/store.ts";
import { describeThreshold } from "../lib/scoring.ts";

export default defineTool({
  description:
    "List product bets, optionally filtered by status. Use at the start of a conversation to surface due reviews.",
  inputSchema: z.object({
    status: z.enum(BET_STATUSES).optional(),
  }),
  async execute({ status }) {
    const bets = await listBets(status);
    return {
      count: bets.length,
      bets: bets.map((bet) => ({
        id: bet.id,
        title: bet.title,
        status: bet.status,
        reviewAt: bet.reviewAt,
        timezone: bet.timezone,
        owner: bet.owner,
        successLine: describeThreshold(bet),
        lastVerdict: bet.verdict?.result,
      })),
    };
  },
});
