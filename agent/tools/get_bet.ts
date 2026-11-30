import { defineTool } from "eve/tools";
import { z } from "zod";
import { getBet } from "../lib/store.ts";
import { describeThreshold } from "../lib/scoring.ts";

export default defineTool({
  description: "Get one bet by id or title, including evidence and the latest verdict.",
  inputSchema: z.object({
    idOrTitle: z.string().min(1),
  }),
  async execute({ idOrTitle }) {
    const bet = await getBet(idOrTitle);
    if (!bet) {
      return { ok: false, error: `No bet matched "${idOrTitle}".` };
    }
    return { ok: true, bet, successLine: describeThreshold(bet) };
  },
});
