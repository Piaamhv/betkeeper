import { defineEval } from "eve/evals";
import { includes } from "eve/evals/expect";

export default defineEval({
  description: "Surfaces due bets at the start of a conversation and uses list_bets.",
  async test(t) {
    const turn = await t.send("What bets need my attention right now?");
    t.succeeded();
    t.calledTool("list_bets");
    t.check(turn.reply ?? "", includes("due"));
  },
});
