---
name: change-the-tables
description: Changes the database safely. Use when asked to add or change a table, a column, an index or a database rule, or to write or run a migration.
---

# Change the tables

A migration is a file that changes the database. They run in order, once each. Undoing one on real data is hard, so go slowly.

## Rules

- Never edit a migration that has already run anywhere. Write a new one.
- Plain SQL files in `migrations`, numbered in order, with a name that says what they do.
- Let Postgres refuse bad data where it can, with `not null`, `check` and foreign keys.
- The old server must still work with the new tables, because both run for a moment during a release. So removing or renaming takes two releases:
  1. Add the new column, fill it in, and use it.
  2. Later, once nothing needs the old one, remove it.

## Steps

1. Say in plain words what changes, why, and what happens to the rows already there. Wait until it is approved.
2. Write the migration.
3. Run every migration from an empty database on PGlite, then run the tests.
4. Add a test for each new thing Postgres should refuse.
5. Give the command for Neon's development branch. A person runs it, not Claude.
6. The live branch comes last, only when asked. Neon's free plan can only go back 6 hours, so say so before anyone runs it.

Never run anything against the live database yourself.
