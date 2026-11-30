# Demo video plan and script

Entries with a YouTube demo get priority. Record after Payam approves the idea and the local demo is ready. Target length: 90–120 seconds. Talk over a screen recording of `eve dev` (terminal UI) or a later web chat, if one is added.

Do not upload until he says so.

## Setup before recording

```bash
cd /workspace/eve-challenge/betkeeper
npm run seed
npm exec -- eve dev
```

Have the seed ledger loaded so the first answer can mention the due onboarding bet.

## Script

**0:00–0:10 — Hook**

"Most product decisions die in a doc. Betkeeper is an eve agent that records the bet and comes back when it's time to score it."

**0:10–0:25 — The due review**

Type: `What bets need my attention?`

Narrate: "It checks the ledger first. This onboarding tooltip was supposed to lift activation to 40%. The review date has already passed, so the bet is due."

**0:25–0:50 — Score with evidence**

Type: `The onboarding tooltip landed at 36% 7-day activation. Score that bet.`

Narrate: "The threshold was 40%, so this is a miss. The agent does not sugar-coat it. The kill line was 35%, so we are in the messy middle: not a success, not an automatic rollback."

**0:50–1:10 — Human approval**

Type: `Don't kill it. Iterate: new threshold is 38% by 14 December.`

Narrate: "If I had said kill, eve would pause for my approval. That's intentional. The agent keeps the books; it does not cancel the work on its own."

**1:10–1:25 — New bet**

Type: `Record a bet: a shorter empty-state video will cut support tickets about setup by 20% by 20 January. Kill it if tickets don't move by then.`

Narrate: "New bets get a hypothesis, a metric, a kill criterion, and a durable review date in Europe/Berlin."

**1:25–1:40 — Close**

"The code is public at GITHUB_URL. Built with eve for the Builder Challenge."

Show the repo tree quickly: tools, skill, schedules, tests.

## If recording is not feasible here

This environment can prepare the script and a clean seeded demo, but a polished voice-over YouTube upload still needs Payam (or an approved recording pass) and a YouTube account. Leave the video URL out of the X post until the upload exists. The entry is still valid without a video; it just loses review priority.
