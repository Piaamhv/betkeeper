import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { autoVerdict, describeThreshold, latestNumericEvidence } from "../agent/lib/scoring.ts";
import type { Bet } from "../agent/lib/types.ts";

describe("autoVerdict", () => {
  it("scores reach and increase as kept when the value meets the threshold", () => {
    assert.equal(autoVerdict("reach", 40, 40), "kept");
    assert.equal(autoVerdict("increase", 40, 41), "kept");
    assert.equal(autoVerdict("increase", 40, 39), "missed");
  });

  it("scores decrease and stay_below as kept when the value is at or under the threshold", () => {
    assert.equal(autoVerdict("decrease", 6, 5.4), "kept");
    assert.equal(autoVerdict("stay_below", 5, 5), "kept");
    assert.equal(autoVerdict("stay_below", 5, 5.1), "missed");
  });

  it("returns null when a number is missing", () => {
    assert.equal(autoVerdict("reach", 40, undefined), null);
    assert.equal(autoVerdict("reach", undefined, 40), null);
  });
});

describe("describeThreshold", () => {
  it("writes a readable success line", () => {
    assert.equal(
      describeThreshold({ direction: "reach", threshold: "40%", metric: "activation" }),
      "activation reaches 40%",
    );
  });
});

describe("latestNumericEvidence", () => {
  it("returns the latest numeric value and ignores notes without numbers", () => {
    const bet = {
      evidence: [
        { at: "1", note: "qualitative only" },
        { at: "2", note: "first reading", value: 10 },
        { at: "3", note: "later reading", value: 16 },
      ],
    } as Bet;
    assert.equal(latestNumericEvidence(bet), 16);
  });
});
