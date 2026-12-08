---
name: new-campaign
description: Set up a new outbound campaign from scratch. Interviews the user to fill the client crib sheet, then writes the campaign config. Use when starting outbound for a new client, product or vertical. Writes two files; pulls, buys and sends nothing.
---

# new-campaign

Produces `clients/<client>.crib.md` and `campaigns/<client>-<vertical>.config.js`. Nothing is pulled, bought or sent.

## Steps

1. **Gather what already exists.** Ask for the client's name and website, plus anything they have: a brief, case studies, a customer list, copy that worked, call recordings or transcripts. If you can fetch web pages, read the website's home, about, case study and customer pages before asking anything, and pre-fill what you can.

2. **Interview in small batches.** Work through `templates/client-crib.md` section by section, three or four questions at a time. Show what you pre-filled and ask the user to correct it. If they don't know an answer, write `unknown` and move on. Never guess a proof number, a customer or a title.

3. **Ask the three questions briefs never answer** (bottom of the crib template): competitors' customers, off-limits geographies, and which proof logos are cleared to name, in what exact wording.

4. **Build the title lists.**
   - Allow-list, most valuable seat first (the order is the ranking when a company has more people than the cap).
   - Deny-list: assistants, PAs, investors, board-only roles, plus anything the client names.
   - Check every allowed title against the deny-list for overlaps ("Co-Founder & CTO" passes on "Co-Founder" unless CTO is denied). Show the user any you find.
   - If the user doesn't know who buys, build `clients/<client>.matrix.md` from `templates/persona-matrix.md` first.

5. **Write the crib sheet** to `clients/<client>.crib.md`.

6. **Write the config.** Copy `templates/campaign.config.js` to `campaigns/<client>-<vertical>.config.js` and fill it from the crib:
   - One vertical per campaign. If the client sells into two, make two configs.
   - `icp.classifier.fit` describes the business model; `exclude` names the near-misses.
   - `suppress` holds every current customer and every proof logo.
   - `stakeholder_cap` from the tier table in CLAUDE.md 3.5.
   - `persona_pain_points`: one sentence per persona, from the matrix.
   - `copy.proof`: only cleared proof, in the client's exact wording, one per email step.
   - `signals.hiring_roles`: the roles the offer actually relates to.
   - Leave `outreach` campaign IDs null.

7. **Stop and summarise** in plain words: who you'll target, who you'll exclude, what the emails will argue, the proof you'll use, and what a 2-lead test run will cost. Ask the user to check it before anything runs.

## Rules

- Never copy another client's config. Their exclusions and proof travel with it.
- Never put API keys, customer lists or lead data anywhere but `.env` and the database.
- If something the copy depends on is missing (cleared proof, a thing to offer in the call to action), say so plainly. A campaign without it shouldn't start.
