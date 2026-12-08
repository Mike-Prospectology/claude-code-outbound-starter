# Sending set-up

Cold email lands in the inbox because of the set-up as much as the copy. Start this on day one: new domains need weeks before they can send cold email, so they are always the slowest part of a launch.

## Domains

- **Never send cold email from your main domain.** Buy separate domains that are clearly yours (`get<yourbrand>.com`, `<yourbrand>hq.co`, `try<yourbrand>.org`).
- Buy a few at a time and let them rest for a few days before adding mailboxes.
- Give each domain a real page, or forward it to your website.

## Mailboxes

- **Google Workspace:** 2 to 3 mailboxes per domain.
- **Microsoft as a second lane,** in its own campaign, so a bad week can be traced to one inbox type instead of taking everything down. It is slower to warm up, so it is never the quick fix.
- One real person's name per group of 10 to 20 mailboxes, each with a full plain-text signature (name, title, company, address) and an opt-out line you have tested.

## DNS records (check every one)

- **MX, SPF, DKIM (2048-bit) and DMARC** on every sending domain.
- Start DMARC at `p=none`, with the reports going to an address you actually read. Move to `p=quarantine` after a couple of clean weeks.
- **Add every domain to [Google Postmaster Tools](https://postmaster.google.com)** (free) and watch its spam rate.

## Warm-up and volume

- **2 to 3 weeks of warm-up before the first cold email.** Leave warm-up running forever, alongside the cold sends.
- Start cold sending low (about 4 a mailbox a day), add 1 a day, and cap at around 15 until the campaign has proven itself, then 20.
- **Size it before you buy:**
  - daily sends needed = monthly sends / 22 working days
  - one Google domain = 3 mailboxes x 15 to 20 = 45 to 60 cold emails a day
  - domains to buy = daily sends / per-domain figure, rounded up, **plus an equal number resting** on warm-up only
- Rotate the resting domains in every couple of weeks.
- Set a gap between sends in your sending tool, so a day's volume is spread out instead of going at 9am.

## Lists

- **Send only to verified addresses.** Send catch-all and risky addresses to LinkedIn instead, or verify them again.
- **Look up each recipient's mail filter** (their domain's MX record). People behind enterprise gateways (Mimecast, Proofpoint, Barracuda) go in their own low-volume lane, sent only from domains you have tested against that filter. In one test, a gateway refused 5 of 8 new domains that had the same age, the same set-up and the same copy.

## Copy that helps

- No links, images, attachments or tracking pixels. **Open tracking off.**
- Plain text. Short. No spam words (free, guarantee, act now, limited time).

## Red flags

| Signal | Threshold | What to do |
|---|---|---|
| Bounces | over 1.5% | Group by sending domain and by recipient filter before blaming the copy or the data |
| Bounces | over 5% | Stop the campaign |
| Human replies | under 0.8% of new contacts | Swap the mailboxes or domain carrying it |
| Warm-up score | under 97 | Rest the mailbox |
| Postmaster spam rate | 0.1% or more | Rest that domain. 0.3% is never acceptable. |

Count human replies only, never out-of-office.

## Every week

- Check every sending domain against the blocklists (Spamhaus DBL, SURBL).
- Look at any domain with 500+ sends whose human reply rate is well below the campaign average.
- Read Postmaster for every domain.
