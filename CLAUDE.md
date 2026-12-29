# Plants and Paws server

The server for Plants and Paws, an iOS app for looking after pets and plants. The app is a separate project. Never change it from here.

This file is for anyone working on the server, and for Claude Code, which reads it at the start of every session.

## The stack

- **Server:** Node 24, TypeScript, Hono with its official Zod OpenAPI package, firebase-admin and pino.
- **Database:** Postgres on Neon's free plan, with Kysely, pg and node-pg-migrate.
- **Tests:** Vitest and PGlite.
- **Style:** ESLint with typescript-eslint, and Prettier.
- **Hosting:** Render's free plan.

Ask before adding any other package.

## The rules live in two skills

Read both before writing, changing or reviewing any code. Nothing in this file repeats them.

- `.claude/skills/server-rules/SKILL.md`: structure. Where code goes, errors, types, safety, saving, tests, and what to ask before doing.
- `.claude/skills/readable-typescript/SKILL.md`: style. Names, shape, size limits.

## Skills for common jobs

- `new-request`: add or change a request the app can make.
- `change-the-tables`: change anything in the database.
- `check-my-change`: review a change before committing.

## Where things are described

- `docs/requests.md`: what the requests, replies and errors look like.
- `migrations/001_first-tables.sql`: the nine tables, designed and tested already.

## How changes get made and checked

1. Keep each change small, under about 200 lines.
2. Run `npm run check`. It checks formatting, lint, import rules and types, then runs the tests.
3. Use `check-my-change` to review it against the rules.
4. A person reads and approves every change before it is committed.

## What Claude must not do

- Never commit or push unless asked in that message.
- Never add code comments. People add their own.
- Never ask for a password, key or database address in chat. Those go straight into `.env`.
- Never suggest something that costs money without saying what it costs.
