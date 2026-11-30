# Betkeeper — pitch

## Problem

Product teams make bets constantly ("this tooltip will lift activation to 40%"). The decision is written down once, then forgotten. There is no one whose job is to come back on the review date, look at the evidence, and say whether the bet held.

Static decision logs do not do this. A chat window that forgets the date also does not do this.

## Solution

Betkeeper is an eve agent that:

1. Turns a decision into a structured bet (hypothesis, metric, threshold, kill criterion, review date)
2. Schedules a durable one-time review
3. Marks overdue bets due every morning (08:00 Europe/Berlin)
4. Scores the bet against evidence — automatically when the metric is numeric
5. Asks the owner to continue, iterate, or kill, and **requires human approval to kill**

It does not change production systems. It keeps the ledger honest.

## Why this should work in the challenge

- **Usefulness:** this is a real PM habit gap, including for Payam. The demo uses concrete product bets, not a toy weather tool.
- **Technical complexity:** the core loop uses eve's distinctive features (dynamic schedules, a daily schedule, typed tools, a skill, and HITL approval), not just a prompt over a chat UI.
- **Creativity:** current public entries are an agent factory, a multi-agent crew, and Telegram automation. Official templates are chat, coding, Slack, incidents, marketing, commerce. A bet ledger that waits and comes back is a different shape.
- **Honesty:** decision logs already exist as documents. The novel part is the scheduled review loop on eve, not the invention of "write down assumptions." Automatic scoring is a threshold comparison, not causal proof. On Vercel Hobby the JSON ledger is ephemeral unless durable storage is added.

## Why it might not win

The prize is modest, so many small entries may appear before 11 December. A missing demo video lowers priority. A numeric scorer is simple by design (the judgment sits in the bet, not in a flashy model). Persistence on the Vercel Hobby filesystem is weak unless durable storage is added later.
