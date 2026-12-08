---
name: write-sequence
description: Write the five-message sequence (three emails and two LinkedIn messages) for one lead or a small sample, using only that lead's stored facts and following docs/copy-rules.md. Use to draft copy, test an angle, or build the prompt the engine's copy stage will use.
---

# write-sequence

## Inputs

- The lead: a database row, JSON, or fields the user pastes.
- The campaign config (`campaigns/<name>.config.js`) and the crib sheet (`clients/<client>.crib.md`).
- `docs/copy-rules.md`. Read it in full every time, before writing a word.

## Steps

1. **List the facts you have**, each with its source and date: research fields, signals, title, company. Drop any fact outside its freshness window (CLAUDE.md 3.9). Drop anything without a source.

2. **Pick the opener** with the waterfall (CLAUDE.md 3.10): the first rung with a real, fresh fact. Then apply the two rules:
   - Does this fact create a need for THIS offer, for THIS person's role? If not, try the next fact, or fall to the role pain line from the config.
   - Is it the best use of this fact at this company? A company-level fact goes to the persona it fits best.

3. **Plan three angles before writing.** Email 1: the gap. Email 2: the mechanism, or a second fact. Email 3: timing, the cost of leaving it. Pick a different proof point for each from `copy.proof`.

4. **Write:**
   - `subject_line`: two words, lowercase
   - `email_copy_1`: observation, so what, proof, a call to action offering a thing
   - `email_copy_2`: new angle, new proof, no call ask
   - `email_copy_3`: timing, new proof, may ask for a call
   - `linkedin_copy_1` and `linkedin_copy_2`: informal, 60 words max, never a call ask
   Use `{{firstName}}` and `{{companyName}}`, never a typed name.

5. **Check it** with `/check-copy`. Fix every failure and check again.

6. **Output JSON:**
   ```json
   {
     "signal_used": "hiring",
     "facts_used": [{ "fact": "...", "source_url": "...", "date": "YYYY-MM-DD" }],
     "subject_line": "...",
     "email_copy_1": "...",
     "email_copy_2": "...",
     "email_copy_3": "...",
     "linkedin_copy_1": "...",
     "linkedin_copy_2": "..."
   }
   ```

## Rules

- If no fact earns the offer, say so and use the role pain line. Never stretch a fact to fit.
- Never write a number, name or date that isn't in `facts_used`.
- When writing several leads, vary the openings across them too. Twenty emails that start "I noticed" read like a mail merge.
