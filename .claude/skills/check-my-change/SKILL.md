---
name: check-my-change
description: Reviews the current change against this server's rules and changes nothing. Use when asked to review or check a change, before a commit, or when asked if something is right.
---

# Check my change

The rules are in `server-rules` and `readable-typescript`. Read both now. This skill only says what to look at and how to report it.

## Steps

1. **Run `npm run check`** and report the result: passed, or the step that failed with its output.
2. **Find the changed files** with `git status` and `git diff`, including new ones.
3. **Read every changed file in full**, not only the changed lines.
4. **Answer these four questions**, with the file and line that prove it:
   - Could someone see or change another person's data?
   - If the internet drops halfway, or the app sends it twice, what happens?
   - Is anything here that we don't need yet?
   - Can one request be followed from start to finish without getting lost?
5. **Look for**:
   - a query without `homeId`
   - a person's id taken from the request instead of the token
   - deleted rows showing up in a read
   - SQL in a route, or a request inside a service
   - a save with no idempotency key, or work outside the transaction
   - a name, email, token or request body in a log or an error
   - a secret in the code, a test or `.env.example`
   - `any`, `as` or `!`
   - an error that is swallowed
   - a request with no test for the wrong person's login
   - a changed or removed field in `/v1`
   - a migration that was edited after it ran
   - code comments added by Claude
6. **Report in three groups**, in this order: **Breaks a rule**, **Risky**, **Fine but could be simpler**. For each finding give the file and line, what could happen in plain words, and the smallest fix. If a group is empty, say so.
7. **Change nothing** until told which ones to fix. Then run `npm run check` again.
