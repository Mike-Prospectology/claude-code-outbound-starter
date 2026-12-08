# Outbound Engine Playbook

This file is for Claude Code. It is the method for building and running multi-channel outbound campaigns (cold email and LinkedIn) from the terminal. Read all of it before writing any code, and follow it over your own defaults.

The person you are working with may be a founder or a GTM engineer. Say what you are about to spend before you spend it, explain what you built in plain words, and never send anything to a prospect without their say-so.

## 0. What you are building

An engine in two layers:

- **The engine**: code that runs the same way for every campaign. Pull a list, verify it, research it, write copy, check the copy, stop for a human, push.
- **The inputs**: a crib sheet per client (`clients/<client>.crib.md`) and a config per campaign (`campaigns/<name>.config.js`). These are the only files that change between campaigns.

If launching a campaign needs a change to the engine's code, the setting belongs in the config instead. Add it there.

**Plain Node.js, run from the terminal:** `node run.js <campaign>`. Not a no-code canvas. The core of this system is branching logic per lead: try source A, then B, then C; use the first fact that is both true and fresh. In code that is a function with early returns. In a node-based workflow tool the data passed between steps tends to arrive empty halfway through a loop, and you cannot read the real error. In a repo you run it, read the error and fix it. Workflow tools are fine for side jobs like reply notifications.

## 1. Seven principles

1. **Nothing is invented.** Every fact in a message is stored on the lead with its source and date. If it is not stored, it does not exist.
2. **Pay once.** Before any paid call, check the database. If the lead already has the email, the research or the signal, reuse it.
3. **Filter before you pay.** Free checks (title, location, size, suppression) run before anything billed per lead.
4. **Test small.** Two leads end to end, then read five messages, then scale. Nearly every expensive fault is visible in the first two leads.
5. **Check the output, not the log.** A run that reports success can still have written the wrong industry into 3,000 emails. Count and read what was saved.
6. **A human reads the copy before anything is sent.** The pipeline never sends on its own.
7. **Fail loudly.** Every outbound call has a timeout, every long loop prints a heartbeat, and anything that fails open (lets a lead through because a check broke) is counted and reported.

## 2. Repo layout to build towards

```
clients/<client>.crib.md            one per client       (from templates/client-crib.md)
clients/<client>.matrix.md          personas x tiers     (from templates/persona-matrix.md)
campaigns/<name>.config.js          one per campaign     (from templates/campaign.config.js)
src/
  pull/          one file per list source, plus suppress.js
  enrich/        icp.js, tier.js, email.js, role-check.js, research.js, signals.js
  copy/          opener.js, generate.js, validate.js, mergefields.js
  store/         database client: upsert on (campaign, dedupe_hash), do-not-contact lookup
  push/          instantly.js, heyreach.js
  normalise.js   the ONLY place the shape of a lead is defined (section 4)
  pipeline.js    runs the stages in order
run.js           CLI entry: node run.js <campaign> [--dry-run] [--limit N] [--push]
.env             API keys, never committed
```

Build it one stage at a time, in the order of section 3. After each stage, run it on two real leads and show the person the result before moving on. The `/build-next-stage` skill walks through this.

## 3. The pipeline

### 3.1 Pull (build the list)

- **Use more than one source.** No database has everyone. List the source you trust most FIRST, so the dedupe keeps its record when two sources find the same person. Our order is in `docs/tool-stack.md`.
- **Know how each source bills.** Some bill per RESULT returned, some per page of results, some per email lookup. A source that bills per result makes a wide search expensive; one that bills per lookup makes the enrichment step the bill. Print the expected credits before every pull and the spend after.
- **Search limits are usually per SEARCH, not per account.** To go deeper, split one broad search into narrower ones (one per country, or one per headcount band). Each split multiplies the calls, so make it a config switch, off by default.
- **Lookalike seeds:** 40 to 50 companies that define the shape of the market, across DIFFERENT sub-verticals. Twenty seeds in one niche return the same companies again and again.
- **Over-pull.** ICP checks and the classifier will drop a large share.
- Never trust a source's "current role" flag, industry label or funding amount without checking (sections 3.4, 3.7 and 3.9).

### 3.2 Normalise and dedupe

`normalise.js` turns every source's record into the one lead shape (section 4) and computes `dedupe_hash`: the lowercased email if there is one, else the LinkedIn profile slug, else company plus full name. Dedupe across sources on `dedupe_hash` AND on the LinkedIn profile, because one source may key a person on their email and another on their profile.

Clean names here. Merge fields render straight from these columns, so they must read as if a human typed them:

- **First name:** first word only; strip honorifics (Dr, Mr), post-nominals (MBA, CFA), emoji and symbols; proper-case. "AARON" and "aaron" both become "Aaron".
- **Company name:** remove bracketed asides, legal suffixes (Ltd, Inc, LLC, Corp), domain tails (.com) and anything after a comma, colon or spaced dash. Keep intentional brand casing (eFundex stays eFundex) and capitalise only all-lowercase words. Leave short all-caps names alone (EY, not Ey) and words with a digit (6sense, not 6Sense).
- **Category words used mid-sentence:** lowercase, then restore acronyms (SMEs, KYC, API, SaaS, B2B, CRM, HR, AI, UK, US). "business banking for smes" in a live email tells the reader nobody looked.

### 3.3 Suppression (before anything is paid for)

Two kinds of company never enter a campaign:

1. **The client's own customers.** Cold-pitching someone who already pays them is the worst thing this engine can do to a client relationship.
2. **Companies named as proof in the copy.** A case study must never arrive in the inbox of the company it describes.

Match on registrable domain (subdomains included) with a normalised company-name fallback, because sources disagree about domains far more often than about names. Also check the `dnc` (do not contact) table: everyone who replied, unsubscribed, bounced or asked not to be contacted, across every campaign.

Competitors of a proof client are NOT suppressed by default. Unless there is an exclusivity agreement, a result named at the rival they are measured against is often the strongest proof there is. Ask the client.

### 3.4 ICP verification

Two layers, because sources get industry wrong.

**Layer 1, free:**

- **Title: check the deny-list FIRST, and let nothing override it.** Allow-list matching passes on partial word overlap, so "Assistant to the Head of Sales" matches "Head of Sales" and "Co-Founder & CTO" matches "Co-Founder". Always deny: assistants, PAs, executive assistants, investors, board-only roles (non-exec, chair, trustee, advisor) and anything outside the buying function.
- **Test the CURRENT role only**, the part before the first separator. LinkedIn headlines carry whole careers ("CEO | Ex-Frontend Developer"), and matching the full string drops real founders on a word from their past.
- **Location and company size** inside the campaign's range. A person's location is not the company's: also check the COMPANY is present in your market, or a UK campaign fills up with UK-based staff of foreign firms that have no UK office.

**Layer 2, an AI classifier** (a small, cheap model, companies in batches of about 10). It judges each company against the config's `fit` and `exclude` text and assigns the copy `segment` in the same call. `exclude` does the real work: name the near-misses (agencies that serve the sector, consultancies, consumer brands, companies that USE the product rather than sell to its buyers). If a batch fails to parse, retry once, then count the companies that went through unclassified and print that number in the run summary.

### 3.5 Tier and decision-maker selection

Tier each company by headcount, which predicts how many people sign off a deal:

| Tier | Employees | People to contact |
|---|---|---|
| Enterprise | 10,000+ | 5+ |
| Large mid-market | 1,000 to 9,999 | 3 to 4 |
| Mid-market | 100 to 999 | 2 to 3 |
| SMB | 1 to 99 | 1 to 2 |

Keep the most relevant N per company, where N is the tier figure capped by `stakeholder_cap` in the config. Relevance depends on the offer, not seniority: if you sell pipeline, the person who owns the revenue number is as relevant as the CEO. The order of the config's `titles` list is the relevance rank. With `stakeholder_spread: true`, take one person per persona (exec, sales, marketing and so on) before any persona gets a second seat.

Do this BEFORE email lookups, so you only pay to enrich people you will contact.

### 3.6 Email waterfall

Find a verified email for each kept lead. Try the finder that verifies at source first, and stop at the first hit:

1. A finder with verification built in (for example AI Ark, which runs BounceBan on catch-all domains).
2. A second finder with its own verification (for example Prospeo).
3. A last-resort aggregator that queries many sources (for example BetterContact).

Store `email_source` and `email_status` (`valid`, `catch_all`, `risky`). A verified mailbox does NOT prove the person still works there: leavers' addresses often keep verifying for years. No email is not a dead end; the lead goes LinkedIn-only (section 3.11).

This playbook covers email and LinkedIn. Calling is a separate playbook with its own rules (in the UK, screen every number against TPS and CTPS before anyone dials).

### 3.7 Is the person still there?

People move every month and providers are slow to notice. One source is never enough.

- Read at least two sources: the list source's role and start date, plus a second (another provider's job history, or a copy of the LinkedIn profile read through a crawler such as Exa).
- A current role ELSEWHERE that started after the role at this company = they moved. Hold them.
- A side role (board, trustee, advisor, non-exec, volunteer) is never a move.
- Two sources agreeing = current. One source only = flag it. Sources disagreeing with no dates = a human reads it.
- Run it twice: when the list is built, and again the week you send.

**Any claim about someone's career is checked against their whole history.** "I saw you joined from X" must be true. Check the start date at the COMPANY, not in the role (a new title at the same company is a promotion, not a join), and check they did not come BACK to a company they worked at before. If in doubt, drop the career claim.

### 3.8 Company research (the stage that matters most, and the cheapest)

Everything personal in the copy comes from one fact: what does this company actually sell, and to whom. The one-line description a list source gives you is the company's own marketing blurb, and it is not enough to open an email with.

1. **Read the company's own website**, including case study, client, about and careers pages. Exa `/contents` crawls subpages in one call. The company describing itself is the most reliable wording there is.
2. **Fall back to a web search** (Parallel `/v1/search`) for sites that block crawlers, single-page sites, and the directory and LinkedIn pages that are not on the domain.
3. **Extract fields with a small model:** `what_they_do`, `named_clients`, `client_sectors`, `positioning`, `years_active`, `hiring_now`. A campaign can ask extra questions of the same pages at no extra cost.
4. **Store it per company**, never per lead, so it is bought once, ever (`company_research` table).

An empty extraction is a failure, not a result: retry or fall back rather than saving a blank. Keep the extraction prompt free of any one industry's vocabulary. A shared prompt that says "fintech" will tell the model a security company is a bank, and it will return nothing.

Typical cost: under a penny per company.

### 3.9 Signals

Company-level events that make the opener about THEM: funding, hiring, news, tools they use, a new leader.

- **Free first.** Some list sources include funding, headcount growth and hiring fields in the search response you already paid for. Read those before calling a signal provider.
- **Once per company, never per person,** and once per company per BUILD. Cache on the company and attach to every stakeholder there.
- **Every signal carries its date and source URL,** stored on the lead. No date, no opener.
- **Freshness windows are hard rules:** funding within 12 months; news within 2 months; new in role 3 to 6 months; a job advert posted within 60 days AND still open, read on the advert itself on the day you load the campaign.
- **Use the source's own amount and currency.** Some providers convert funding to US dollars, and "$39.7M" landing on a UK company that announced £30m is wrong.
- **Read the date of the EVENT, not of the page.** A news index gives every headline on it the page's date, and a recap article retells an old event under today's date. Check each dated fact on its own article and look for a second source.
- Small companies (25 to 200 staff) rarely have funding or news. Expect hiring, tools and the company's own website to carry most openers. That is a fact about the list, not a bug.

### 3.10 The opener (observation waterfall)

Pick ONE observation per lead. Walk this list and use the first rung with real, fresh, stored data:

1. **funding** (last 12 months)
2. **hiring** for a role your offer relates to (posted within 60 days, still open)
3. **tech stack** (a tool your offer replaces or plugs into)
4. **new in role** (3 to 6 months)
5. **engagement** (they posted or commented on a relevant topic; store the post URL)
6. **recent news** (last 2 months)
7. **colleague** (someone else at the company is already in the campaign)
8. **company context** (from the research: what they sell, who they name as clients)
9. **role pain** (no fact fired: open on the pressure of their job, from the persona matrix)
10. **generic fallback** (a true, category-level line)

Two rules decide which fact wins:

- **The observation must earn the offer.** Choose the fact that most directly creates a need for what THIS client sells, for THIS person's role. Not the newest, not the most impressive. A fact that leads nowhere (an award, a rating) loses to the role pain.
- **The same fact means different things to different people.** A funding round is a pipeline argument to a sales leader, a cost argument to a finance director, and nothing at all to an engineer. Score each company-level fact per persona, spend it on the person it fits best, and let everyone else fall to their own fact or their role pain.

Store `signal_used` on every lead. Never invent a signal. A true, general line beats a specific, false one, because only the false one can be disproved by the person reading it.

### 3.11 Routing

| Lead has | Channel |
|---|---|
| email + a real observation (rungs 1 to 8) + LinkedIn profile | `multi`: email and LinkedIn |
| email, fallback opener only | `email` |
| no email, LinkedIn profile | `linkedin` |
| neither | skip |

LinkedIn capacity is scarce (roughly 20 to 25 connection requests and up to 40 messages a day per LinkedIn account), so spend it where there is something real to say. Around 3,000 people is a sensible ceiling for one campaign.

### 3.12 Copy

Five messages per lead, stored as separate fields so each can be read and pushed on its own:

| Field | Step | Rules |
|---|---|---|
| `subject_line` | email 1 | two words, lowercase |
| `email_copy_1` | the opener | observation, why it matters, proof, a soft offer. No call ask. |
| `email_copy_2` | a new angle | a different fact or angle and different proof. No call ask. |
| `email_copy_3` | timing | the cost of leaving it. The ONLY step that may ask for a call. |
| `linkedin_copy_1` | after they connect | 60 words max, informal, no call ask |
| `linkedin_copy_2` | follow-up | a new angle, 60 words max, no call ask |

Emails 2 and 3 thread under email 1 with no new subject. Every step names a DIFFERENT proof point; the same client three times reads like one lucky result.

**The full rules are in `docs/copy-rules.md`.** Every prompt that writes copy reads that one file. Never keep a second set of copy rules inside a script, or corrections stop reaching the copy.

**Mode.** Either the model writes each lead's messages (best quality, roughly $0.06 a lead at full price, about a penny with the Batch API), or it writes a template pack once and the engine fills it from stored facts (near zero per lead, but it can only say what the stored facts say). Use the strongest model for copy: smaller models copy the BAD examples in a long brief instead of avoiding them. Use small models for classification and extraction.

**Merge fields.** Write and check in one syntax, `{{firstName}}`, then render per platform before saving, so what a reviewer reads is exactly what is sent. Instantly takes `{{firstName}}` as it is; HeyReach uses `{FIRST_NAME}` and has no spintax. Spintax is `{{RANDOM | option a | option b}}`. Never put a merge field inside a RANDOM block. Check both platforms' current syntax in their docs before you rely on it.

### 3.13 Check the copy, then a human reads it

`validate.js` rejects a message and regenerates it, with the error attached to the retry (without the error a retry is just a re-roll), when it has:

- more words than the cap (email 80, LinkedIn 60, opener line 25), counted on the LONGEST spintax path
- an em dash, an exclamation mark, a link, an image, or any mention of open tracking
- a call ask anywhere but email 3, or a question before the final call to action
- a banned word or a spam word (section 5)
- a paragraph of more than three sentences, or no blank line between paragraphs
- a sign-off or a name at the end
- the sender's company name (unless the client wants it named)
- the reader's company in the third person ("Acme's team" instead of "your team")
- a number, name or date that is not in the lead's stored fields

Then STOP. Build a review page or table with a sample of every opener type, and a human reads it. Treat the sample as a verdict on the template or the signal: if one opener type reads badly, fix it once and every lead using it is fixed.

Do not use an AI "would I reply?" score as the quality bar. In our testing it barely moved across real improvements and kept telling us to give away, in email 1, the thing the reply is meant to earn. Judge on real reply rates and a human read.

### 3.14 Push

Only on an explicit `--push`, only for leads a human approved, and never twice (store `pushed_instantly_at` and `pushed_heyreach_at` and check them first). The traps we have hit are in `docs/lessons.md`. The short version:

- **Test every new sending path on your own inbox first,** then read back the first real send: recipient, thread, body.
- **HeyReach:** a campaign is tied to its lead list, and deleting the list kills the campaign. Build the campaign, take it out of draft, PAUSE it, add the leads, then resume. Every step's backup text must be a real message, because that is what gets sent when the main step cannot be.
- **Instantly:** accepts leads while the campaign is a draft. Turn open tracking off. Set a gap between sends so a day's volume does not all go at 9am.
- **Every script reads credentials, the database and sender IDs from the campaign config.** A hardcoded sender list sends from the wrong accounts.
- **A reply on one channel stops the other.** Sweep replies into the `dnc` table on a schedule.

## 4. The lead record

`normalise.js` is the only place this shape is defined. Each stage receives a lead, adds fields and passes it on. No stage reaches back into a previous stage's data, and no module invents a field name. snake_case in the database; camelCase only inside merge fields.

```js
{
  // who (pull + normalise)
  first_name, last_name, full_name, job_title, linkedin_url, country,
  company_name, company_website, company_size, industry,

  // state
  campaign, dedupe_hash, source,
  status,            // 'new' -> 'enriched' -> 'copy_ready' | 'copy_review' -> 'pushed'

  // selection (ICP, tier)
  segment, tier, persona, buying_role,   // buying_role: decision_maker | champion | influencer | end_user

  // contact
  email, email_source, email_status,     // email_status: valid | catch_all | risky
  role_confirmed, role_checked_at,

  // signals: flat columns, every one with a date and a source URL
  funding_round, funding_amount, funding_date, funding_url,
  hiring_role, hiring_posted_at, hiring_url,
  news_headline, news_date, news_url,
  new_in_role_date, tech_stack,

  // opener + routing
  signal_used,       // 'funding' ... 'generic_fallback' (section 3.10)
  channel,           // 'multi' | 'email' | 'linkedin'
  copy_variant,      // A/B tag, assigned from dedupe_hash so it never changes between runs

  // copy (canonical {{firstName}}, rendered per platform before save)
  subject_line, email_copy_1, email_copy_2, email_copy_3,
  linkedin_copy_1, linkedin_copy_2,
  review_notes,      // why a lead was flagged for review

  // outreach
  pushed_instantly_at, pushed_heyreach_at
}
```

Company research lives in its own table keyed by domain (`company_research`) and is joined in, so it is bought once per company.

Anything that is not saved is lost on the next run and quietly changes what happens downstream. If a later stage relies on something a stage works out, it is a column. `templates/schema.sql` creates these tables.

Persist `persona` and `buying_role`, and record replies in `dnc` with `reason = 'replied'`. That join is what eventually tells you which titles actually answer, which is the only persona evidence that beats a guess. Report replies per COMPANY as well as per person: reaching three people at one company should be judged by whether the company replied.

## 5. Copy in one screen

The full rules, with examples, are in `docs/copy-rules.md`. The ones that matter most:

- Line 1: what we noticed. Line 2: what it means for what THIS person is measured on. Then the offer, as the answer to line 2. **Test:** read line 1, then the offer, skipping the middle. A stranger must see why we mentioned it.
- "You" and "your", never "they", "their" or "Acme's".
- Soften any guess: "I'd guess", "might", "could".
- Plain words a 10-year-old knows. Their industry's terms are fine; ours (SQL, GTM, ICP, top of funnel) are not.
- One question per email, at the end, offering a THING (a one-pager, a sample list, a case study). Not a call, until email 3.
- Under 80 words, 60 is better. Three sentences a paragraph at most, a blank line between paragraphs.
- No links, images or attachments in any cold email. Offer the thing, and send it by hand when they say yes.
- No flattery ("impressive", "congrats"), no filler ("just following up", "circling back"), no em dashes, no exclamation marks, no sign-off.
- Banned words: leverage, utilise, seamless, robust, streamline, unlock, empower, landscape, ecosystem, journey, synergy, holistic, actionable, enhance, revolutionise, game-changer.
- Spam words: free, guarantee, act now, limited time. Say "on us" or "no charge".

## 6. Cost control and re-run safety

- **Quote before you spend.** Before any run, print the expected calls and credits per provider. Ask before anything over the ceilings in the config's `limits`.
- **Check the table before every paid call.** Filter to rows that genuinely lack the value and print the split ("reusing 1,840 stored, looking up 160"). One engine re-bought every stored signal on every rebuild and drained about 21,000 credits without a single error.
- **When a stage is skipped to save money, restore ALL its outputs** from the stored row, not just pass or fail. A row missing any output is unprocessed.
- **Rebuild only what fails.** Every regeneration filters to failing rows first.
- **Check the budget before every unit of work,** not between phases. A ceiling checked between rounds is overshot by a whole round.
- **Batch, then cache.** The Batch API halves model cost for work nobody is waiting on. Prompt caching pays only on SEQUENTIAL calls: in a batch, every request misses the cache and pays to write it. A batch keeps running and billing after your process stops, and its results stay fetchable for 29 days, so collect them rather than regenerating.
- **Page database reads in a stable order** (`order by id`). Unordered paging while something else writes to the table silently skips rows, so a push under-reads and a check reports clean by not looking.
- **Never print API keys** or the contents of `.env`.

## 7. The build loop

```
1  node run.js <campaign> --dry-run --limit 2   real pull, checks, enrichment and copy on 2 leads. Writes nothing.
2  read both records and all ten messages. Fix.
3  draft 5 leads across different opener types. Writes nothing. Read them.
4  fix, then repeat 3 until clean
5  node run.js <campaign>                        at scale, with spend printed per stage
6  check the SAVED output: segment coverage, word counts on the longest spin path,
   people per company against the cap, leads with no copy, which database you wrote to,
   how many companies skipped the classifier
7  check every dated fact against its own source
8  a human reads the copy
9  node run.js <campaign> --push
```

**Do not change the engine's code during a campaign build.** Ship the campaign on the engine that works, then improve the engine against a 20-lead test set. Every improvement tested mid-build is billed to the campaign.

## 8. Never

- Never send, or push, without a human having read the copy.
- Never invent a fact, a signal, a number or a career move.
- Never keep more people per company than the cap, or any assistant, PA, investor or board-only role.
- Never ask for a call in a LinkedIn message.
- Never trust a source's industry label, role flag, funding amount or page date.
- Never pay twice for the same data.
- Never invent an API endpoint. Read the provider's docs (linked in `docs/tool-stack.md`) before writing a client, and ask the person to paste them if you cannot reach them.
- Never build your own LinkedIn automation. Use a sending tool built for it and stay inside its daily limits.
- Never commit `.env`, lead lists or exports. Lead data lives in the database.
