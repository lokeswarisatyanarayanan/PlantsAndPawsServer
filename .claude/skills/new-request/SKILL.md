---
name: new-request
description: Adds or changes a request the app can make to this server, one small step at a time. Use when asked to add a request, an endpoint, a route or a new server feature.
---

# New request

Follow `server-rules` and `readable-typescript`. This skill only gives the order of work.

## First

1. Look it up in `docs/requests.md`. If it isn't there, or something is unclear, ask before writing.
2. Say in plain words what the app sends, what comes back, and what can go wrong.
3. Check the tables already hold what it needs. If they don't, stop and use `change-the-tables`.

## Then, one step at a time

1. **The shape.** The Zod schemas for what comes in and goes out, with an example. The plain title, the long description and the errors it can send back go here too, never in the routes.
2. **The SQL.** The queries, each one taking `homeId`. Show the SQL that really runs.
3. **The rules.** The service, only if there are rules.
4. **The route.** Connect them, with the right status codes. Four or five lines that read like steps. Any setup code hides behind one clearly named line in `app.ts`.
5. **The tests.** At least these:
   - it works
   - a wrong shape answers 422 and says which field
   - no login answers 401
   - someone else's login answers 404
   - for anything that saves, sending it twice saves it once
   - it is in the docs, which `test/docs.test.ts` checks for every route
6. **Try it.** Give one command to run and what it should show. Check how it looks on `/docs`. Never put a real token in the chat or in a file.

No new file until it's worth it. When you show a file, walk through what one request does in it.

Stop after each step until it is approved. Small steps can go together if they stay under about 200 lines.

## At the end

- Update `docs/requests.md` if anything changed.
- Say what the app has to do to use it, and leave the app code alone.
