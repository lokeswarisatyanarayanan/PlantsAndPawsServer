# Plants and Paws server

The server for Plants and Paws, an app for looking after pets and plants.

## Setting up

You need Node 24. With fnm, run these in this folder:

```
fnm use
npm install
```

npm refuses to install on any other version of Node.

## Commands

| Command           | What it does                                                 |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Starts the server, and restarts it when a file changes       |
| `npm run check`   | Checks formatting, lint, import rules and types, then tests  |
| `npm test`        | Runs only the tests                                          |
| `npm run format`  | Fixes the formatting                                         |
| `npm run migrate` | Runs any new files in `migrations` on the database in `.env` |

## The docs

The docs show every request, with examples and the errors it can send back.

- **Online:** https://plants-and-paws-csgx.onrender.com/docs
- **On your computer:** http://localhost:3000/docs, with the server running

The description behind the page is at `/openapi.json`.

## How I build with AI

I design the server and set the rules. Claude Code writes the code to those rules, and I review every change against them before it goes in.

The rules are public too: start with [CLAUDE.md](CLAUDE.md), then the skills in [.claude/skills](.claude/skills).

## Settings

The server runs without a `.env` file for now, but `npm run migrate` needs one. To change a setting, copy `.env.example` to `.env` and edit the copy.

| Setting        | What it is                           | If it's missing         |
| -------------- | ------------------------------------ | ----------------------- |
| `PORT`         | The port the server listens on       | 3000                    |
| `DATABASE_URL` | The address of the Postgres database | `npm run migrate` stops |
