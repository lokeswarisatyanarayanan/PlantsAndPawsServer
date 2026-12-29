---
name: readable-typescript
description: The style rules for this server. Use before writing, changing or reviewing any TypeScript here, or when asked to make code easier to read.
---

# Readable TypeScript

A reader should understand a file from top to bottom without comments and without opening another file.

## How it should read

- Function calls read like sentences: `addPetsToHome(pets, homeId)`.
- A route is four or five lines that read like steps: check the shape, do the work, send the answer.
- Long API descriptions go in the feature's `schemas` file, never in the routes.
- Setup code hides behind one clearly named line in `app.ts`.
- No new file until it's worth it.
- The main thing comes first in a file, with the details below it.
- One function does one thing. If you need "and" to describe it, split it.
- No clever one-liners. Two plain lines are better.

## Names

- Full, everyday words. No short forms, except `id` and `url`.
- No vague names like `data`, `info`, `item`, `manager`, `handler`, `helper`, `temp` or `result2`.
- A function name is a verb phrase. A true or false name reads as a question: `isExpired`, `hasLeft`.
- The name in the code is the name in the app: a pet, a home, a care plan, a care day. Do not invent a second word for the same thing.
- Database columns are `snake_case`. Everything in TypeScript and JSON is `camelCase`. Change between them in `queries` only.
- A number has a name that says what it means. 0, 1, and 2 for halving or doubling are fine as they are.

## Shape

- Use `async` and `await`. No `.then` chains.
- Stop early at the top of a function, so the main path is not indented.
- At most two levels of nesting. Deeper code becomes a named function.
- Functions, not classes. The one exception is `AppError`.
- `const` always. If something has to change, say why when you show the step.
- No `reduce`, and no chain longer than two steps. Name each step.
- No ternary inside a ternary.
- Named exports only.
- A function is about 25 lines at most, and a file about 150.

## Tests

- The name is a sentence: "does not show someone else's pet".
- Three blocks: set up, do it, check it. Taking turns is fine when the test tells one short story.

## Before you show a step

When you show a file, walk through what one request does in it.

Read the code back to yourself out loud. Fix anything that doesn't sound like a sentence, then show it.
