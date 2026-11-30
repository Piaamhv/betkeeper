# Betkeeper

An [eve](https://eve.dev) agent that turns product decisions into bets, remembers the review date, and comes back to score them.

Built by [Payam Hoveidi](https://github.com/Piaamhv) for the [eve Builder Challenge](https://eve.dev/challenge) (due 11 December 2026). Submitting the entry still requires a public X post that tags [@eve](https://x.com/eve) and mentions the Builder Challenge.

## Demo

[Demo video](VIDEO_URL_HERE)

The 90–120 second walkthrough shows a due review, a scored miss, an iterate (not a kill), and a new bet. The video link will be added once the demo is uploaded.

## The problem

Teams write decisions down, then never check whether the bet paid off. Notion decision logs go stale. People ship, move on, and repeat the same weak assumptions.

## The solution

Tell Betkeeper what you decided. It stores a structured bet:

- hypothesis
- metric, direction, and threshold
- kill criterion
- review date (default timezone `Europe/Berlin`)

On the review date, a one-time [dynamic schedule](https://eve.dev/docs/dynamic-schedules) marks the bet due (the reminder is durable; on Vercel Hobby the JSON ledger is not, unless you add storage). A daily scan at 08:00 Europe/Berlin does the same for anything overdue. In the next conversation the agent leads with due reviews, records evidence, scores the bet (a numeric threshold comparison, not causal proof), and asks whether to continue, iterate, or kill. **Killing a bet requires human approval.** The agent never changes a production system by itself.

## Why this uses eve

Official templates and current public challenge entries cover chat UIs, coding agents, Telegram automation, and multi-agent crews. Betkeeper is built around the thing eve is unusually good at: work that waits, then resumes.

- Typed tools under `agent/tools/`
- A load-on-demand skill for writing a scorable bet
- Dynamic one-time review schedules
- A daily overdue scan
- Human approval on `close_bet` when the action is `kill`
- Deterministic unit tests for scoring and storage
- An optional live eval when model credentials are present

## Quick start

Needs Node.js 24 or newer. Do not attach a payment card. Use a free Vercel / AI Gateway path or a key you already have.

```bash
npm install
cp .env.example .env   # only if you need a local key
npm run seed           # loads four sample bets into data/bets.json
npm test
npm run demo           # replays the sample review against the real ledger
npx eve dev --no-ui    # or: npm exec -- eve dev
```

`data/bets.json` is gitignored. `data/seed-bets.json` is the committed demo ledger.

To chat in the terminal UI:

```bash
npm exec -- eve dev
```

Try:

- "What bets need my attention?"
- "The onboarding tooltip landed at 36% activation. Score it."
- "Kill the pricing banner work."
- "Record a bet: we'll cut time-to-first-value to 4 minutes by 14 December."

## Project layout

```
agent/
  instructions.md
  tools/            create, list, get, evidence, score, close, track record
  skills/write-a-bet.md
  schedules/        one-time reviews + daily overdue scan
  lib/              store, scoring, schedule helpers
data/seed-bets.json
evals/              optional live eval
tests/              deterministic unit tests
scripts/demo-session.ts
```

## Persistence

The ledger is a JSON file. Locally it lives at `data/bets.json` and survives restarts.

On Vercel, the default path is `/tmp/betkeeper-bets.json`, which is **ephemeral**. After a cold reset the ledger can disappear. The review schedule payload still carries `betId` and `title`, so the agent can mark a skeletal due record — not a full reconstruction of hypothesis, evidence, or thresholds. Treat a Hobby deploy as a demo unless you point `BETKEEPER_DATA_PATH` at durable storage, or later swap in Blob/Postgres on a free tier, with no payment card.

## Security

- Secrets belong in `.env` or Vercel project env, never in git.
- `.gitignore` already ignores `.env*`, except `.env.example`.
- Scan the full git history before making the repository public: `git grep -nE 'sk-|key-|TOKEN|SECRET|API_KEY' $(git rev-list --all)` and a history scan such as `gitleaks`.
- The HTTP channel uses `placeholderAuth()` in production, so a public deployment will not accept anonymous browser calls until you replace it (for example with a password or `none()` for a short public demo).

## Deploy (optional, free tier only)

```bash
npx eve link --non-interactive --project betkeeper
npx eve deploy --non-interactive --yes --project betkeeper
```

Do not add a payment method. If Vercel asks for a card, stop.

## License

Source in this repository is released under the MIT License for the challenge entry. The eve framework itself remains under its own license (Apache-2.0).
