import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import type { Bet } from "../agent/lib/types.ts";

async function loadStore() {
  return import("../agent/lib/store.ts");
}

function sample(partial: Partial<Bet>): Bet {
  const now = "2026-11-30T08:00:00.000Z";
  return {
    id: "bet_test",
    title: "Test bet",
    hypothesis: "It will work",
    metric: "activation",
    direction: "reach",
    threshold: "40%",
    thresholdValue: 40,
    killCriterion: "Stop if under 35%.",
    reviewAt: "2026-11-29T08:00:00.000Z",
    timezone: "Europe/Berlin",
    owner: "Payam",
    status: "open",
    evidence: [],
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

describe("bet store", () => {
  let dir: string;

  before(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "betkeeper-"));
    process.env.BETKEEPER_DATA_PATH = path.join(dir, "bets.json");
  });

  after(async () => {
    await rm(dir, { recursive: true, force: true });
    delete process.env.BETKEEPER_DATA_PATH;
  });

  it("round-trips a bet and marks overdue ones due", async () => {
    const store = await loadStore();
    const bet = sample({ id: "bet_overdue" });
    await store.upsertBet(bet);
    const loaded = await store.getBet("overdue");
    assert.equal(loaded?.id, "bet_overdue");
    const changed = await store.markDueAndOverdue(new Date("2026-11-30T09:00:00.000Z"));
    assert.equal(changed.length, 1);
    assert.equal(changed[0]?.status, "due");
    const due = await store.listBets("due");
    assert.equal(due.length, 1);
  });
});
