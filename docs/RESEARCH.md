# eve Builder Challenge — research

Checked on 30 November 2026 (Europe/Berlin).

## 1. Is the challenge open?

Yes. The official page at https://eve.dev/challenge is live.

- Deadline: 11 December 2026
- Prize: 10 winners, each receives $100 in Vercel AI Gateway credits plus limited-edition eve swag
- Judging: technical complexity, usefulness, creativity
- Submission is a **public X post** that follows and tags @eve, mentions "Builder Challenge", and links a public code repository
- A YouTube demo is optional but entries with a video are prioritized
- Winners are contacted on X
- Official inspiration examples: Voice Agent, eve Web Chat, eve Coding Agent, plus "Slack threads into a weekly brief"

Announced by @eve on 24 November 2026: https://x.com/eve/status/2125349070302765285

## 2. Is Payam eligible (Germany)?

Published materials do not list a country allow-list or a Germany ban.

The challenge page itself has no geographic restriction. If Vercel's [Program Participation Terms](https://vercel.com/legal/program-participation-terms) apply, a participant must:

- be the age of majority in their place of residence
- not be a Vercel / partner / judge employee (or immediate family / household)
- not be a government entity, engaged in illegal activity, or on the U.S. Treasury sanctions list
- accept that the program is "void where prohibited"

Germany allows skill-based contests. Payam lives in Hamburg, is a German (and Iranian) citizen, and is a product manager, not a Vercel employee. Nothing on the published page makes a German resident ineligible. The entry is not submitted until he approves it.

This is not legal advice. If he were on a sanctions list, he would be ineligible under those terms.

## 3. What must be delivered

1. A project built with the eve framework (agent, extension, integration, or app)
2. Public source repository
3. Public X post tagging @eve, mentioning Builder Challenge, with a short description and the repo URL
4. Optional YouTube demo (priority in review)
5. Follow @eve

No Devpost form. No registration form on the challenge page beyond the X post.

## 4. Official templates and nearby products (avoid clones)

From https://vercel.com/templates/eve (30 Nov 2026): Coding Agent, Company Brain, Web Chat, Mem0 Agent, BELL Stack, Discord Community Agent, Software Factory, Incident Response Agent, Slack Starter, Voice Agent, GitHub Maintainer, Vercel Drives, TanStack Agent, Data Analyst, Marketing Team, Personal Agent, Memory Agent, Contentful, Sanity Copilot, Content Agent, Commerce Platform, Python agent.

Existing public Builder Challenge posts found on X (not retweets):

- https://github.com/usepersona-dev/persona — "agent factory" for always-on agents (WhatsApp, Telegram, Web)
- https://github.com/frankievalentine/lopsi-bot-eve — multi-agent crew template
- https://github.com/BraveRam/tg-agent — Telegram account automation
- https://x.com/webmcpx/status/2125399657283273193 — a page scan comment, not a real entry

Decision-log and assumption-tracker *ideas* already exist in product practice (Notion docs, Founder OS-style bet lists, generic "outcome review agents"). I did not find an eve Builder Challenge entry that makes durable scheduled reviews + human-approved kill decisions the core product.

Ideas I rejected because they were crowded or too close to Payam's other work:

- Slack weekly brief — official example
- Nebenkostenabrechnung checker — Mieterverein Hamburg already ships a free KI check
- Generic Widerspruch / Bescheid drafter — several German consumer tools already exist
- Insurance claim check — overlaps Claim Check (Codegeist)

## 5. Chosen idea: Betkeeper

A durable eve agent that records a product bet and comes back to score it.

See `PITCH.md` and `betkeeper/README.md`.
