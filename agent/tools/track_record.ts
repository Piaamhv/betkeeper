import { defineTool } from "eve/tools";
import { z } from "zod";
import { listBets } from "../lib/store.ts";

export default defineTool({
  description:
    "Summarize the owner's betting record: how often bets were kept, missed, inconclusive, or killed, plus open and due counts.",
  inputSchema: z.object({
    owner: z.string().optional(),
  }),
  async execute({ owner }) {
    const all = await listBets();
    const bets = owner
      ? all.filter((bet) => bet.owner.toLowerCase() === owner.trim().toLowerCase())
      : all;
    const counts = {
      open: 0,
      due: 0,
      kept: 0,
      missed: 0,
      inconclusive: 0,
      iterating: 0,
      killed: 0,
      scored: 0,
    };
    for (const bet of bets) {
      counts[bet.status] += 1;
    }
    const decided = counts.kept + counts.missed;
    const hitRate = decided === 0 ? null : Math.round((counts.kept / decided) * 100);
    const due = bets.filter((bet) => bet.status === "due").map((bet) => ({
      id: bet.id,
      title: bet.title,
      reviewAt: bet.reviewAt,
    }));
    return {
      owner: owner ?? "all",
      total: bets.length,
      counts,
      hitRatePercent: hitRate,
      due,
      note:
        decided < 3
          ? "Too few scored bets to claim a pattern. Treat the hit rate as a sketch, not a grade."
          : "Hit rate is kept / (kept + missed). Inconclusive and killed bets are counted separately.",
    };
  },
});
