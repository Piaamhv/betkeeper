import { defineSchedule } from "eve/schedules";
import { markDueAndOverdue } from "../lib/store.ts";

export default defineSchedule({
  cron: "0 8 * * *",
  timezone: "Europe/Berlin",
  async run() {
    const changed = await markDueAndOverdue();
    console.log(`Betkeeper marked ${changed.length} bet(s) due.`);
  },
});
