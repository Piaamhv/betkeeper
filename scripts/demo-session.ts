/**
 * Replay the contest demo against the real ledger and scoring code.
 * Does not start a model or call paid APIs.
 */
import { describeThreshold, autoVerdict, latestNumericEvidence } from "../agent/lib/scoring.ts";
import { getBet, listBets, nowIso, upsertBet, newBetId } from "../agent/lib/store.ts";
import { toIsoReviewAt } from "../agent/lib/schedule-time.ts";
import type { Bet } from "../agent/lib/types.ts";

function line(text = "") {
  process.stdout.write(`${text}\n`);
}

function heading(text: string) {
  line();
  line(`▸ ${text}`);
  line();
}

const due = await listBets("due");
heading("What bets need my attention?");
if (due.length === 0) {
  line("No due bets. Run `npm run seed` first.");
  process.exit(1);
}
for (const bet of due) {
  line(`DUE  ${bet.title}`);
  line(`     ${describeThreshold(bet)}`);
  line(`     review was ${bet.reviewAt} (${bet.timezone})`);
  line(`     kill if: ${bet.killCriterion}`);
}

const onboarding = await getBet("onboarding tooltip");
if (!onboarding) {
  throw new Error("Missing onboarding bet");
}

heading("The onboarding tooltip landed at 36% 7-day activation. Score that bet.");
onboarding.evidence.push({
  at: nowIso(),
  note: "7-day activation after the tooltip shipped.",
  value: 36,
  source: "demo run",
});
const automatic = autoVerdict(
  onboarding.direction,
  onboarding.thresholdValue,
  latestNumericEvidence(onboarding),
);
if (automatic !== "missed") {
  throw new Error(`Expected missed, got ${automatic}`);
}
onboarding.verdict = {
  at: nowIso(),
  result: "missed",
  rationale: "36% is below the 40% threshold, but above the 35% kill line.",
  observedValue: 36,
};
onboarding.status = "missed";
onboarding.updatedAt = nowIso();
await upsertBet(onboarding);
line(`Score: ${automatic} (observed 36 vs threshold ${onboarding.thresholdValue})`);
line("That is a threshold comparison, not proof the tooltip caused the move.");
line("Kill line was 35%. This is the messy middle — not a success, not an automatic rollback.");

heading("Don't kill it. Iterate: new threshold is 38% by 14 December.");
onboarding.threshold = "38%";
onboarding.thresholdValue = 38;
onboarding.reviewAt = toIsoReviewAt("2026-12-14", onboarding.timezone);
onboarding.status = "iterating";
onboarding.updatedAt = nowIso();
onboarding.evidence.push({
  at: nowIso(),
  note: "Iterate: new threshold 38% by 14 December. Kill was not used, so no approval prompt.",
});
await upsertBet(onboarding);
line("Status: iterating");
line(`New success line: ${describeThreshold(onboarding)}`);
line(`Next review: ${onboarding.reviewAt} (${onboarding.timezone})`);
line("A kill would have paused for human approval. The agent keeps the books; it does not cancel the work on its own.");

heading("Record a new bet: shorter empty-state video cuts setup tickets 20% by 20 January.");
const created: Bet = {
  id: newBetId(),
  title: "Shorter empty-state video cuts setup tickets 20%",
  hypothesis:
    "A shorter empty-state video will cut support tickets about setup by 20%, because new users currently stall on the first screen.",
  metric: "setup support tickets",
  direction: "decrease",
  threshold: "20% drop",
  thresholdValue: 20,
  killCriterion: "Kill it if tickets don't move by 20 January.",
  reviewAt: toIsoReviewAt("2027-01-20", "Europe/Berlin"),
  timezone: "Europe/Berlin",
  owner: "Payam",
  status: "open",
  evidence: [],
  createdAt: nowIso(),
  updatedAt: nowIso(),
};
await upsertBet(created);
line(`Created ${created.id}`);
line(`Success line: ${describeThreshold(created)}`);
line(`Review: ${created.reviewAt} (Europe/Berlin)`);
line(`Kill criterion: ${created.killCriterion}`);

heading("Ledger after the demo");
const all = await listBets();
for (const bet of all) {
  line(`${bet.status.padEnd(12)} ${bet.title}`);
}
line();
line("Demo finished. All writes used the real Betkeeper store and scorer.");
