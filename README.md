# Tempus

**An AI-native task scheduler**, rebuilt in 2026 from a 2017 PHP MVC final project.
Write tasks the way you talk. Claude turns them into structured, prioritized work.

```
"email sarah tues 3pm"  ──▶  Claude (tool use)  ──▶  { title, dueAt, priority, tags }  ──▶  Postgres
```

## Stack

| Layer      | Tech                                                                    |
| ---------- | ----------------------------------------------------------------------- |
| Framework  | Next.js 15 (App Router, Server Actions), React 19                       |
| Language   | TypeScript, strict                                                      |
| Styling    | Tailwind CSS, dark by default                                           |
| Database   | Postgres 16 via Prisma                                                  |
| Auth       | Email + password, bcrypt, signed JWT in an httpOnly cookie (`jose`)     |
| AI         | Claude via `@anthropic-ai/sdk`, forced tool use + prompt caching        |
| Validation | Zod on env, forms and every AI response                                 |
| Tests / CI | Vitest, GitHub Actions (typecheck, lint, test, build)                   |

## Features

- **Natural-language entry.** "Ship the report by Friday, urgent" becomes a task with title, due date, priority and tags.
- **Focus coach.** One click sends your open tasks to Claude, which reprioritizes them and gives a reason for each.
- **Works without a key.** With no `ANTHROPIC_API_KEY`, tasks are saved as typed and the header shows an "AI off" badge.
- **Per-user data.** Every query and mutation is scoped to the signed-in user.

## Quickstart

Needs Node 22+ and Docker. An [Anthropic API key](https://console.anthropic.com/) is optional.

```bash
npm install
docker compose up -d            # Postgres on :5432
cp .env.example .env            # set AUTH_SECRET (openssl rand -base64 32) and optionally ANTHROPIC_API_KEY
npm run db:push                 # create tables
npm run db:seed                 # demo login: demo@tempus.app / demo1234
npm run dev                     # http://localhost:3000
```

## Scripts

| Command             | What it does                        |
| ------------------- | ----------------------------------- |
| `npm run dev`       | Dev server                          |
| `npm run build`     | Production build                    |
| `npm start`         | Serve the production build          |
| `npm run typecheck` | `tsc --noEmit`                      |
| `npm run lint`      | ESLint                              |
| `npm test`          | Vitest                              |
| `npm run db:push`   | Sync the Prisma schema to the db    |
| `npm run db:seed`   | Seed the demo user and sample tasks |
| `npm run db:studio` | Browse data in Prisma Studio        |

## Layout

```
legacy/              original 2017 PHP MVC app, kept for posterity
prisma/              schema (User, Task) and seed script
src/app/             landing, login, register, /app task queue
src/components/      QuickAdd, TaskList, FocusCoach, AuthForm
src/lib/ai/          parse-task.ts and prioritize.ts (Claude calls)
src/lib/actions/     server actions for auth and tasks
src/lib/auth.ts      JWT session helpers
src/middleware.ts    guards /app/*
```

## How the AI calls work

Both calls force a single tool call (`tool_choice: { type: "tool" }`), so Claude always returns JSON
matching a schema, which Zod then validates. There is no prose parsing. The static system prompt is
marked with `cache_control` so repeat calls reuse the cached prefix. The model defaults to
`claude-sonnet-5-5` and can be changed with `ANTHROPIC_MODEL`.

## Security notes

- Passwords hashed with bcrypt (cost 10). Login errors don't reveal whether an email exists.
- Sessions are HS256-signed JWTs in `httpOnly`, `SameSite=Lax` cookies with a 7-day lifetime.
- The app refuses to start if `AUTH_SECRET` is missing or shorter than 32 characters.
- AI-suggested updates are only applied to task ids that belong to the current user.

## Roadmap

- Recurring tasks ("every weekday at 9am")
- `⌘K` command palette
- Calendar sync (iCal / Google)
- Streaming focus-coach output
- Playwright E2E tests in CI
