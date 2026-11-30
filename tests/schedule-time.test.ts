import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scheduleDisplayName, toScheduleAt } from "../agent/lib/schedule-time.ts";

describe("toScheduleAt", () => {
  it("turns a date-only value into 09:00 local time", () => {
    assert.equal(toScheduleAt("2026-12-14"), "2026-12-14T09:00");
  });

  it("keeps an explicit local datetime", () => {
    assert.equal(toScheduleAt("2026-12-14T14:30"), "2026-12-14T14:30");
  });
});

describe("scheduleDisplayName", () => {
  it("slugifies titles", () => {
    assert.equal(
      scheduleDisplayName("Onboarding tooltip lifts activation to 40%"),
      "review-onboarding-tooltip-lifts-activation-to-4",
    );
  });
});
