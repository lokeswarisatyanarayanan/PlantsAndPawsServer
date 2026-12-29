# Requests

Every request under `/v1` needs `Authorization: Bearer <Firebase token>`. Everything is JSON, in camelCase.

## For now

| Request | What it does |
| --- | --- |
| `GET /health` | Is the server up |
| `GET /health/database` | Can it reach Postgres |
| `POST /v1/me` | First login. Makes the person and their home together. Safe to repeat |
| `GET /v1/pets` | Everyone, including pets who have left |
| `POST /v1/pets` | Add one or several. Needs an `Idempotency-Key` |
| `PATCH /v1/pets/{id}` | Change one, or set the day they left |
| `DELETE /v1/pets/{id}` | Remove one added by mistake |

## A pet

- `id`: a UUID made on the phone.
- `kind`: `dog`, `cat`, `plant` or `other`.
- `name`: 1 to 40 letters.
- `look`: which sticker they use, such as `georgie`.
- `birthYear`, `birthMonth`, `birthDay`: any can be missing. A day needs a month.
- `birthIsRough`: true for "About 5".
- `leftOn`: the day they left, or null.

## Later

| Request | What it does |
| --- | --- |
| `DELETE /v1/me` | Deletes the account |
| `PATCH /v1/home` | Name, and which parts of Settling in are done |
| `GET /v1/today?careDay=` | Everything Today needs |
| `POST /v1/care-plans` | Add one or several, with their pets |
| `PATCH /v1/care-plans/{id}` | Change one, or who it covers |
| `DELETE /v1/care-plans/{id}?linked=` | Remove one, and `keep` or `remove` anything that follows it |
| `PUT /v1/care-plans/{id}/pets/{petId}/next-date` | The date from the vet card |
| `PUT /v1/care-plans/{id}/day-times/{careDay}` | Move it for today only |
| `POST /v1/care-logs` | Done or skipped, for several pets |
| `PATCH /v1/care-logs/{id}` | Change one pet's log |
| `DELETE /v1/care-logs/{id}` | Undo one |
| `DELETE /v1/taps/{tapId}` | Undo a whole tap |
| `GET /v1/care-logs?petId=&before=` | History, 50 at a time |

## When it goes wrong

Always `{ "code", "message", "requestId" }`. `invalid` also has a list of fields and what is wrong with each.

| Status | Code | What happened |
| --- | --- | --- |
| 400 | `key_missing` | A save came without a key |
| 401 | `not_signed_in` | The token is missing or too old |
| 404 | `not_found` | Not there, or not yours |
| 409 | `still_saving` | The same save is still running |
| 409 | `plan_has_linked` | Something follows this plan |
| 422 | `key_reused` | Same key, different request |
| 422 | `invalid` | Something in the request is wrong |
| 426 | `update_needed` | This version of the app is too old |
| 429 | `slow_down` | Too many requests |
| 500 | `server_error` | Our fault |
