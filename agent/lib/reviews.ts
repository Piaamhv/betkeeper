import { schedules } from "eve/schedules";
import { scheduleDisplayName, toScheduleAt } from "./schedule-time.ts";
import type { Bet } from "./types.ts";
import betReviews from "../schedules/bet-reviews.ts";

export async function scheduleBetReview(bet: Bet): Promise<string | undefined> {
  try {
    const client = await schedules(betReviews);
    const created = await client.create({
      name: scheduleDisplayName(bet.title, bet.id),
      expression: {
        type: "single",
        at: toScheduleAt(bet.reviewAt),
        timezone: bet.timezone,
      },
      payload: {
        betId: bet.id,
        title: bet.title,
      },
    });
    return created.name;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Could not create review schedule for ${bet.id}: ${message}`);
    return undefined;
  }
}

export async function cancelBetReview(scheduleName: string | undefined): Promise<void> {
  if (!scheduleName) {
    return;
  }
  try {
    const client = await schedules(betReviews);
    await client.delete(scheduleName);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Could not cancel review schedule ${scheduleName}: ${message}`);
  }
}
