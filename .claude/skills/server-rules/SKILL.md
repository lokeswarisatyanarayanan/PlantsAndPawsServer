---
name: server-rules
description: The structure rules for this server. Use before writing, changing or reviewing any code here, including routes, services, queries, schemas, errors, saving, tests and settings.
---

# Server rules

If a rule here makes the code harder to read, say so. Do not work around it.

## Where code goes

```
src/
  main.ts        starts the server
  app.ts         builds it, so tests don't need a running server
  settings.ts    reads and checks the settings
  http/          login check, idempotency keys, errors, request ids, docs
  database/      the connection, its types, transactions
  features/
    pets/        routes, service, queries, schemas
migrations/
test/
```

- One folder for each feature. Inside it:
  - `routes` knows HTTP. It checks the shape and picks the status code.
  - `service` knows the rules. It never sees a request or a response.
  - `queries` knows SQL, and nothing else.
  - `schemas` holds the Zod shapes.
- A route and the code that answers it live together. No controller files or classes.
- If there is no rule to apply, a route can call a query directly. Do not write a service that only passes things along.
- A feature never uses another feature's queries. It uses that feature's service.
- Share code when it is needed a third time, not before. Name the file after what it does. No `utils`, `helpers` or `common`.

## Keep it simple

- No interface with one implementation, no base classes, no dependency injection library.
- Do not build for later. Build what the current step needs.

## Whose data it is

These matter most.

- The person always comes from the checked token. Never from the body, the address or a header the app fills in.
- Every query on pets, plans or logs takes a `homeId` and uses it in the `where`.
- Someone else's thing answers 404 `not_found`, exactly like one that doesn't exist.
- Every request has a test using the wrong person's login.

## Errors

- One `AppError` with a code and a status. Rules throw it. One place turns it into a reply.
- Every error looks like `{ "code", "message", "requestId" }`. The codes are in `docs/requests.md`. Ask before adding one.
- An expected problem gets its own code. A bug is logged in full, and answers 500 `server_error` with no details.
- Never catch an error and carry on silently.

## Types

- `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` stay on.
- No `any`, no `as` to silence an error, no `!`.
- Check everything from outside with Zod where it comes in: requests and settings. Inside, trust the types.
- Types come from the Zod schemas. Never write the same shape twice.
- The server refuses to start if a setting is missing, and says which one.

## Saving

- Ids are made on the phone. The server checks they are UUIDs.
- Every POST that creates something needs an `Idempotency-Key`. Save the key and the work in one transaction, so both happen or neither does.
- The same key with the same request gets the same answer again. The same key with a different request answers 422 `key_reused`.
- Deleting sets `deleted_at`. Every read leaves deleted rows out.
- Never put a value into SQL by joining text. Kysely passes it safely.

## Secrets and logs

- Secrets live in `.env`, which git ignores. `.env.example` has the names only.
- Logs hold the request id, which request it was, the status and how long it took. Never names, emails, tokens, or what is in a request.
- `GET /health` never touches the database, so Render's checks don't keep Neon awake.

## Requests

- Everything the app uses starts with `/v1`.
- In `/v1` only add. Never rename or remove a field, because old versions of the app stay on phones for months.

## Docs

- `/docs` shows every request, and `/openapi.json` is the description behind it. Both work locally and online.
- Every request has a plain title, an example, and the errors it can send back.
- Long descriptions live in the feature's `schemas` file, never in the routes.
- Setting up the docs is one clearly named line in `app.ts`.
- A test checks that every route is in the docs. Never skip a route to make it pass.

## Tests

- Test whole requests first, through the app, with a real database on PGlite.
- Mock Firebase only. Never mock our own code.
- Test a small function by itself only when its rules are tricky.
- Each test makes its own data. Its name says what should happen.
- Two requests at the same moment can't be tested properly on PGlite. Say so when it matters, and test those on Neon's development branch.

## Stop and ask first

- Adding a package.
- Changing a table, or a file in `migrations` that has already run.
- Changing what a request or reply looks like.
- Anything that costs money.
- Anything that touches the live database.
