import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  scheduleDisplayName,
  toIsoReviewAt,
  toScheduleAt,
} from "../agent/lib/schedule-time.ts";

describe("toScheduleAt", () => {
  it("turns a date-only value into 09:00 local time", () => {
    assert.equal(toScheduleAt("2026-12-14"), "2026-12-14T09:00");
  });

  it("keeps an explicit local datetime", () => {
    assert.equal(toScheduleAt("2026-12-14T14:30"), "2026-12-14T14:30");
  });
});

describe("toIsoReviewAt", () => {
  it("stores a Berlin winter morning as 08:00 UTC", () => {
    assert.equal(toIsoReviewAt("2026-12-14", "Europe/Berlin"), "2026-12-14T08:00:00.000Z");
  });

  it("stores a Berlin summer morning as 07:00 UTC", () => {
    assert.equal(toIsoReviewAt("2026-07-14", "Europe/Berlin"), "2026-07-14T07:00:00.000Z");
  });

  it("keeps an explicit UTC timestamp", () => {
    assert.equal(
      toIsoReviewAt("2026-12-14T08:00:00.000Z", "Europe/Berlin"),
      "2026-12-14T08:00:00.000Z",
    );
  });
});

describe("scheduleDisplayName", () => {
  it("slugifies titles and includes the bet id so names stay unique", () => {
    assert.equal(
      scheduleDisplayName("Onboarding tooltip lifts activation to 40%", "bet_onboarding40"),
      "review-onboarding-tooltip-lifts-onboarding40",
    );
  });
});
