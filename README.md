# Unhold

**A case workspace for frozen bank and UPI accounts in India.** Record what the bank said, keep the papers together, and get a letter draft to review and send yourself.

[Live site](https://www.unhold.live) · [Demo, no account needed](https://www.unhold.live/demo) · [हिन्दी](https://www.unhold.live/hi)

[![CI](https://github.com/thribhuvan003/unhold/actions/workflows/ci.yml/badge.svg)](https://github.com/thribhuvan003/unhold/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![Unhold home page](docs/screenshots/home-en.png)

Unhold never contacts a bank and never promises an unfreeze. It is not a law firm, a bank product or a government service. If money is being stolen right now, call **1930**.

## The problem

The bank's SMS is vague, nobody says which papers are needed, and the next step is unclear. Some people do nothing. Others pay "unfreeze agents".

## How it works

| Step | You | Unhold |
| --- | --- | --- |
| 1. Facts | Answer short questions | Builds a structured case |
| 2. Papers | Upload the notice and documents | Stores them privately and flags unreadable ones |
| 3. Letter | Fill the blanks and review | Drafts it. If your amount and the notice differ, it asks which is right |
| 4. Send | Send it yourself and keep the proof | Opens the next letter only after that proof |
| 5. Follow up | Opt in to reminders | Reminds you when a reply is due |

The full rules are in [Product and safety](docs/PRODUCT_AND_SAFETY.md).

## Architecture

![Unhold architecture](docs/architecture.svg)

Next.js 16, React 19 and TypeScript on Vercel (Mumbai), with Supabase Postgres and private storage.

| Decision | Why |
| --- | --- |
| Case tables are closed to the browser | Every read and write passes an access check on the server |
| AI is opt-in, with plain templates behind it | A letter still works if a model is down or refused |
| Jobs run from a Postgres queue | Serverless functions time out, so stuck jobs are retried or set aside |
| No sending code for banks | The user owns every letter. CI fails if auto-send code appears |

## Checking the AI

| Command | What it measures |
| --- | --- |
| `pnpm eval:judge` | Whether the judge itself is reliable, using explanations with planted mistakes |
| `pnpm eval:notice` | Right freeze reason, wrong amounts, invented legal claims |
| `pnpm eval:consistency` | Whether the same notice gets the same answer every time |

The judge is a different model from the one that writes. It caught 8 of 8 planted mistakes and flagged none of the 6 correct explanations. The last two commands create cases, so point them at a test database.

## Run locally

**Node ≥ 22.14 · pnpm 10.12.1**

```bash
git clone https://github.com/thribhuvan003/unhold.git
cd unhold
pnpm install --frozen-lockfile
cp .env.example .env.local    # never commit secrets
# apply supabase/migrations/ to your Supabase project
pnpm dev
```

```bash
pnpm verify           # lint · types · unit · contracts · no-auto-send · build
pnpm test:e2e:smoke   # Playwright
```

Env keys: [`config/VERCEL_ENV_KEYS.md`](config/VERCEL_ENV_KEYS.md).

## Repository layout

| Path | Contents |
| --- | --- |
| [`app`](app) | Pages in English and Hindi, and the `/api/v1` routes |
| [`components`](components) | Case, papers and letter screens |
| [`lib/agents`](lib/agents) | Intake, document checks, drafting, evidence and follow-up |
| [`lib/jobs`](lib/jobs) | Queue: claim, retry, dead-letter |
| [`supabase/migrations`](supabase/migrations) | Schema, access rules and status changes |
| [`scripts`](scripts) | AI evals, the retrieval corpus and the auto-send guard |
| [`tests`](tests) | Unit, contract and browser tests |
| [`docs`](docs) | Safety rules, deployment and research notes |

## Status

Public beta. Extraction can be wrong and guidance can go out of date. Only the bank and the authority that ordered the hold can release an account.

[Contributing](CONTRIBUTING.md) · [Report a security issue](SECURITY.md) · [MIT License](LICENSE)
