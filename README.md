# Claude Code Outbound Starter

The playbook we use to build multi-channel outbound campaigns (cold email and LinkedIn) from the terminal with [Claude Code](https://claude.com/claude-code).

Clone it, open Claude Code in the folder, and Claude already knows the method: how to build a list, check it, research every company, find a true reason to write to each person, write copy that passes a strict set of rules, and stop so a human reads it before anything is sent.

This is the method and the templates, not our production engine. It gives Claude Code what it needs to build your own version one stage at a time, and tells you which tools to connect.

Made by Michael Kyriakides at [Prospectology](https://prospectology.co.uk). The full course and live campaign builds are on [YouTube](https://www.youtube.com/@michaelkyriakidesprospectology).

---

## Who it's for

- Founders running their own outbound
- GTM engineers building an outbound system for a sales team
- Anyone following the [outbound course on YouTube](https://www.youtube.com/@michaelkyriakidesprospectology)

## What's inside

| File | What it is |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | The playbook. Claude Code reads it automatically when you open the folder. |
| [`docs/tool-stack.md`](docs/tool-stack.md) | What to hook up, in what order, how each tool bills, and what we don't use. |
| [`docs/copy-rules.md`](docs/copy-rules.md) | The rules every email and LinkedIn message has to pass, with good and bad examples. |
| [`docs/deliverability.md`](docs/deliverability.md) | Domains, mailboxes, warm-up and the numbers that tell you to stop. |
| [`docs/lessons.md`](docs/lessons.md) | The mistakes that cost us money, so they don't cost you. |
| [`templates/client-crib.md`](templates/client-crib.md) | One per client: offer, proof, ICP, titles, who never to contact. |
| [`templates/campaign.config.js`](templates/campaign.config.js) | One per campaign: every setting, with the reasoning inline. |
| [`templates/persona-matrix.md`](templates/persona-matrix.md) | Who buys, what they're measured on, and what to say when no signal fires. |
| [`templates/schema.sql`](templates/schema.sql) | A starting database (Supabase / Postgres) for leads, research and do-not-contact. |
| [`examples/`](examples/) | A filled-in crib sheet for a made-up company. |
| [`.claude/skills/`](.claude/skills/) | Four commands for Claude Code: `/new-campaign`, `/build-next-stage`, `/write-sequence`, `/check-copy`. |
| [`.env.example`](.env.example) | The API keys the engine uses. Copy to `.env` and fill in. |

## How the engine works

```
 Pull from 2-3 list sources
   -> Clean names, remove duplicates
   -> Remove customers, proof logos and do-not-contact
   -> Check ICP fit (free checks first, then an AI classifier)
   -> Pick the right 1-4 decision-makers per company
   -> Find and verify emails
   -> Check each person still works there
   -> Research each company from its own website
   -> Find signals (hiring, funding, news, new in role)
   -> Pick ONE true, fresh observation per person
   -> Route: email + LinkedIn, email only, or LinkedIn only
   -> Write 3 emails + 2 LinkedIn messages
   -> Check every message against the rules
   -> STOP. A human reads it.
   -> Push to Instantly (email) and HeyReach (LinkedIn)
```

## Quick start

1. Install [Claude Code](https://claude.com/claude-code) and Node.js 20 or later.
2. Clone this repo and open it:
   ```bash
   git clone https://github.com/Mike-Prospectology/claude-code-outbound-starter.git
   cd claude-code-outbound-starter
   cp .env.example .env
   ```
3. Read [`docs/tool-stack.md`](docs/tool-stack.md) and sign up for the minimum stack. Put the keys in `.env`.
4. **Buy your sending domains now.** They need two to three weeks of warm-up before they can send cold email ([`docs/deliverability.md`](docs/deliverability.md)).
5. Start Claude Code in the folder (`claude`) and type `/new-campaign`. It interviews you and writes your crib sheet and campaign config.
6. Type `/build-next-stage` and build the engine one stage at a time. Every stage is tested on two real leads before the next one starts.
7. Before anything is sent, run `/check-copy` and read the messages yourself.

## The rules that matter most

1. **Never invent anything.** Every fact in a message is stored with its source and date.
2. **The observation has to earn the offer.** If a stranger can't see why you mentioned it, pick another fact.
3. **Pay once.** Check the database before any paid lookup.
4. **Test on two leads, read five messages, then scale.**
5. **A human reads the copy before anything is sent.**

## Want it built and run for you?

This is the method we use for our own pipeline and for our clients. If you'd rather have it built and run for you, that's what we do at [Prospectology](https://prospectology.co.uk).

## Licence

[CC BY 4.0](LICENSE). Use it, change it and share it, including commercially. Just credit Prospectology.
