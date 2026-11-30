import { defineTool } from "eve/tools";
import { z } from "zod";
import { getBet, nowIso, upsertBet } from "../lib/store.ts";

export default defineTool({
  description:
    "Append evidence to a bet without scoring it yet. Use this when the user shares a metric snapshot, a CSV takeaway, or a qualitative observation.",
  inputSchema: z.object({
    idOrTitle: z.string().min(1),
    note: z.string().min(2).max(2000),
    value: z.number().optional().describe("Numeric observation, if available."),
    source: z.string().max(200).optional().describe("Where the evidence came from."),
  }),
  async execute({ idOrTitle, note, value, source }) {
    const bet = await getBet(idOrTitle);
    if (!bet) {
      return { ok: false, error: `No bet matched "${idOrTitle}".` };
    }
    bet.evidence.push({
      at: nowIso(),
      note: note.trim(),
      value,
      source: source?.trim(),
    });
    bet.updatedAt = nowIso();
    await upsertBet(bet);
    return { ok: true, bet };
  },
});
