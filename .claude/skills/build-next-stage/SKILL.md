---
name: build-next-stage
description: Build the next stage of the outbound engine, in the order CLAUDE.md section 3 sets out, test it on two real leads, and show the result before moving on. Use when building the engine for the first time, or adding or rebuilding one stage.
---

# build-next-stage

The engine is built one stage at a time. A stage is done when it has run on two real leads and the user has seen the result.

## Build order

1. `run.js` (CLI with `--dry-run`, `--limit N`, `--push`), `normalise.js` (the lead record, CLAUDE.md 4), `store/` (upsert on `campaign` + `dedupe_hash`, the `dnc` lookup), and the schema in `templates/schema.sql`
2. Pull from the first list source, then dedupe and suppression
3. ICP checks: free checks, then the classifier
4. Tier and decision-maker selection
5. Email waterfall
6. Current-role check
7. Company research
8. Signals
9. The opener (observation waterfall)
10. Routing
11. Copy generation, with the rules from `docs/copy-rules.md`
12. `validate.js` and a review page or table
13. Push to Instantly, then HeyReach
14. Extra list sources, one at a time

## For each stage

1. **Find where you are.** Look at what exists in `src/` and what `pipeline.js` runs. Confirm with the user which stage is next.
2. **Read the method.** The CLAUDE.md section for this stage, and `docs/tool-stack.md` for the provider.
3. **Read the provider's API docs before writing a client.** Never invent an endpoint, header or parameter. If you can't reach the docs, ask the user to paste them.
4. **Quote the cost of a 2-lead test** (calls and credits per provider) and wait for a go-ahead.
5. **Write the module:**
   - Reads and writes only fields defined in `normalise.js`. A new field is added there first, and to the schema.
   - Checks the database before any paid call and prints "reusing N stored, looking up M".
   - Every `fetch` has a timeout (`AbortSignal.timeout`), and 429 and 5xx responses retry with backoff.
   - Long loops print a heartbeat. Anything that fails open is counted and reported.
   - Credentials, database and sender IDs come from the campaign config and `.env`, never hardcoded.
   - Prints spend at the end of the stage.
6. **Run it:** `node run.js <campaign> --dry-run --limit 2`. Show the user the two records as they now stand, field by field. Point out anything empty or odd.
7. **Wire it into `pipeline.js`**, run the two leads once more end to end, and commit.

## Rules

- Never build two stages at once. A fault found five stages later costs five times as much to find.
- Never test at scale. Two leads, then five read by a human, then the full run.
- Never change the engine while a real campaign is building through it. Finish the campaign, then improve the engine on a 20-lead test set.
