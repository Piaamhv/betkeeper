---
description: Use when writing or tightening a product bet, including hypothesis, metric, threshold, kill criterion, and review date.
---

# Write a bet that can actually be scored

A useful bet is a decision with a date attached, not a slogan.

## Required fields

1. **Hypothesis** — what we believe will happen, and the shortest why.
2. **Metric** — one measurable thing, not a bundle of hopes.
3. **Direction and threshold** — increase / decrease / reach / stay_below, plus a number when possible.
4. **Kill criterion** — what would make us stop or roll back. If we cannot name this, the bet is not ready.
5. **Review date** — a real calendar date, usually 1–8 weeks out. Default timezone is Europe/Berlin.

## Quality bar

- Prefer one metric. If the user names three, ask which one would change the decision.
- If they give no number, still record the bet, but warn that scoring will be manual and easier to fudge.
- Do not invent a baseline or a threshold. Ask.
- A review date of "later" or "after launch" is not a date. Pick a day.
- Kill criteria like "if it doesn't work" are too vague. Push for a line such as "roll back if activation is still under 35% after 14 days".

## After the bet exists

- Call `create_bet` rather than only writing it in chat.
- Read the tool result back in one short paragraph: success line, review date, kill criterion.
- Remind the user that killing work later requires their approval.
