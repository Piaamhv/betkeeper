import { defineTool } from "eve/tools";
import { z } from "zod";
import { BET_DIRECTIONS, type Bet } from "../lib/types.ts";
import { newBetId, nowIso, upsertBet } from "../lib/store.ts";
import { toIsoReviewAt } from "../lib/schedule-time.ts";
import { scheduleBetReview } from "../lib/reviews.ts";
import { describeThreshold } from "../lib/scoring.ts";

export default defineTool({
  description:
    "Create a product bet with a hypothesis, metric, threshold, kill criterion, and review date. Schedules a durable review.",
  inputSchema: z.object({
    title: z.string().min(3).max(160).describe("Short name for the bet."),
    hypothesis: z
      .string()
      .min(8)
      .max(2000)
      .describe("What we believe will happen, and why."),
    metric: z.string().min(2).max(200).describe("The measurable thing we will look at."),
    direction: z.enum(BET_DIRECTIONS),
    threshold: z
      .string()
      .min(1)
      .max(80)
      .describe("Human-readable success line, e.g. '40%' or '12 signups / day'."),
    thresholdValue: z
      .number()
      .optional()
      .describe("Numeric threshold used for automatic scoring, if the metric is numeric."),
    baseline: z.string().max(80).optional().describe("Current value, if known."),
    killCriterion: z
      .string()
      .min(4)
      .max(500)
      .describe("What would make us stop or roll back."),
    reviewAt: z
      .string()
      .min(8)
      .describe("Review date as YYYY-MM-DD, YYYY-MM-DDTHH:mm, or ISO timestamp."),
    timezone: z
      .string()
      .default("Europe/Berlin")
      .describe("IANA timezone for the review, default Europe/Berlin."),
    owner: z.string().max(80).optional(),
  }),
  async execute(input) {
    const now = nowIso();
    const bet: Bet = {
      id: newBetId(),
      title: input.title.trim(),
      hypothesis: input.hypothesis.trim(),
      metric: input.metric.trim(),
      direction: input.direction,
      threshold: input.threshold.trim(),
      thresholdValue: input.thresholdValue,
      baseline: input.baseline?.trim(),
      killCriterion: input.killCriterion.trim(),
      reviewAt: toIsoReviewAt(input.reviewAt, input.timezone || "Europe/Berlin"),
      timezone: input.timezone || "Europe/Berlin",
      owner: input.owner?.trim() || "Payam",
      status: "open" as const,
      evidence: [],
      createdAt: now,
      updatedAt: now,
    };
    const scheduleName = await scheduleBetReview(bet);
    bet.scheduleName = scheduleName;
    await upsertBet(bet);
    return {
      ok: true,
      bet,
      successLine: describeThreshold(bet),
      scheduleCreated: Boolean(scheduleName),
      note: scheduleName
        ? `A one-time review is scheduled for ${input.reviewAt} (${bet.timezone}).`
        : "The bet was saved, but a durable review schedule could not be created in this environment. The daily overdue scan will still mark it due.",
    };
  },
});
