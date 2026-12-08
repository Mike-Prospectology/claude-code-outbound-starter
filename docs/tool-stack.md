# What to hook up

You don't need everything on day one. Start with the minimum stack, send a small campaign, then add tools where the gaps show up.

Prices and plans change, so check each provider's pricing page before you commit. What matters more than the price is **what each one bills on**, because that decides where your money goes.

## The minimum stack (your first campaign)

| Job | Tool | Why |
|---|---|---|
| Build and run the engine | [Claude Code](https://claude.com/claude-code) + an [Anthropic API key](https://console.anthropic.com) | Claude Code builds the engine with you. The API key is what the engine itself uses to check companies and write copy. |
| People and company data | [AI Ark](https://ai-ark.com) (or Prospeo, or GetLeads) | Names, titles, LinkedIn profiles and company details to build the list from. |
| Database | [Supabase](https://supabase.com) | Every lead, fact and message lives here, so nothing is bought twice. Free tier to start. |
| Company research | [Exa](https://exa.ai) | Reads each company's own website so the copy has a true fact to open with. Costs pennies. |
| Email sending | [Instantly](https://instantly.ai) | Sends the email sequence from your warmed-up mailboxes. |
| Mailboxes | Google Workspace, on domains bought for sending | See [`deliverability.md`](deliverability.md). **Buy these first:** they need weeks of warm-up. |

## The full stack

### List building: use two or three sources

No single database has everyone. Pull from several, then dedupe on email and LinkedIn profile, keeping the record from the source you trust most.

| Tool | What we use it for | Bills on | Tip |
|---|---|---|---|
| [AI Ark](https://ai-ark.com) | Our first source: the strongest people and LinkedIn data we've found. Also finds emails. | Results returned | Filter tightly in the search itself. A wide search costs money even for people you throw away. |
| [Prospeo](https://prospeo.io) | Second source to fill gaps, and our main email finder. | Search pages, plus email lookups | Split big searches by headcount band to get past the per-search ceiling. |
| [GetLeads](https://www.getleads.io) | Third source, more coverage. Also filters on company description, technologies, new-in-role dates and growth. | Depends on plan | Match industries to its own list of labels first (one unknown label fails the whole search). Cap people per company in your own code: asking its API to do it on a broad search was slow for us. Docs: [getleads.io/docs.txt](https://www.getleads.io/docs.txt) |

### Email finding and verification

Stop at the first source that returns a verified address.

1. **AI Ark** email finder, with BounceBan verification built in (handles catch-all domains).
2. **Prospeo** email finder, with its own catch-all verification.
3. **[BetterContact](https://bettercontact.rocks)** as the last-resort net: it checks 20+ sources. [API docs](https://doc.bettercontact.rocks).

### Company research

| Tool | What it does | Roughly |
|---|---|---|
| [Exa](https://exa.ai) `/contents` | Reads the company's own site, including case study, client and about pages, in one call. | About $1 per 1,000 pages |
| [Parallel](https://parallel.ai) `/v1/search` | Web search for what Exa can't reach: blocked sites, one-page sites, directory listings. | About $1 per 1,000 searches |
| Claude (a small model) | Pulls structured fields out of the pages: what they do, named clients, sectors, positioning. | A fraction of a penny per company |

Research is per COMPANY, never per person, and it is stored, so you buy it once.

### Signals (the "why now")

| Source | Gives you | Note |
|---|---|---|
| Your list sources' own fields | Funding, headcount growth, hiring | Already in the response you paid for. Read these first. |
| [PredictLeads](https://predictleads.com) | Job openings, financing events, news events, technology detections, by company domain | Uses an API key and token pair. Ask once per company per build. [Docs](https://docs.predictleads.com) |
| [Companies House](https://developer.company-information.service.gov.uk) (UK, free) | Directors, appointments and resignations, filings | Good for checking a director is still in post. |
| Exa / Parallel | A company's own news and press page | Small companies rarely make the signal databases. |

### Sending

| Tool | Channel | Note |
|---|---|---|
| [Instantly](https://instantly.ai) | Email | Open tracking off. Set a gap between sends. [Developer docs](https://developer.instantly.ai) |
| [HeyReach](https://heyreach.io) | LinkedIn | Spreads messages across several LinkedIn accounts. Roughly 20 to 25 connection requests and up to 40 messages a day per account. |
| Google Workspace (and Microsoft as a second lane) | Mailboxes | 2 to 3 mailboxes per sending domain. |
| [Google Postmaster Tools](https://postmaster.google.com) | Monitoring | Free. Add every sending domain and watch the spam rate. |
| A domain and mailbox provider (we use [InboxKit](https://inboxkit.com)) | Infrastructure | Buys domains, sets up mailboxes and DNS records for you. |

### The model

- **Copy:** the strongest Claude model you can afford (Sonnet or Opus). Smaller models copy the bad examples in a long brief instead of avoiding them.
- **Classification and extraction:** the latest Haiku. Fast and cheap, and it doesn't need to write.
- **Bulk work:** Anthropic's Message Batches API costs half as much for anything nobody is waiting on, such as copy for 2,000 leads.

## Sign-up order

1. Anthropic API key and Claude Code
2. **Sending domains and mailboxes** (start warm-up now, it takes 2 to 3 weeks)
3. Supabase (run [`templates/schema.sql`](../templates/schema.sql) in its SQL editor)
4. One list source
5. Exa
6. Instantly
7. A second and third list source, and the email finders
8. PredictLeads and Parallel
9. HeyReach, once you have LinkedIn accounts ready to send from

Put each key in `.env` as you go, using the names in [`.env.example`](../.env.example).

## Before writing any integration

Have Claude Code read the provider's API docs first. Endpoints, headers and limits change, and an invented endpoint fails in ways that look like a working run. If Claude Code can't reach the docs, paste them in.

## What we don't use for this

- **A no-code workflow tool for the core pipeline** (n8n, Make, Zapier). Fine for side jobs like reply notifications, wrong for per-lead branching logic you need to debug.
- **A separate lookalike tool.** The list sources' own lookalike search, plus a wide list of seed companies, covered it for us.
- **Phone numbers for email and LinkedIn campaigns.** Calling is its own playbook, with its own screening rules.
