# Lessons that cost us money

Every rule in [`CLAUDE.md`](../CLAUDE.md) is there because something went wrong. These are the ones worth knowing before you build. Names and identifying details are removed.

## Facts and dates

**1. Old job adverts make the worst openers.**
A data provider kept adverts "live" based on when it last saw them, so a job posted a year earlier read as "hiring now". Across about 5,000 of our own sent emails, openers about a job advert had the lowest reply rate of any opener (0.45%), below emails with no observation at all (0.84%), and they were the most-used opener.
**Rule:** an advert counts only if it was posted in the last 60 days and is still open, checked on the advert itself on the day you load the campaign. No readable date, no hiring opener.

**2. A listing page gives every headline its own date.**
Research read a company's press index and stamped an old acquisition with the page's month. The email said the deal completed "in October"; it had completed well over a year earlier. When we checked every dated fact in that campaign's unsent emails, about 1 in 7 was wrong and another 1 in 5 couldn't be confirmed by its source.
**Rule:** check every date on the event's own article, read the year twice, and look for a second source. A fact that is true but old still reads as stale, so fall back instead.

**3. Some providers convert the money.**
Funding stored in US dollars reached UK companies that had announced their round in pounds.
**Rule:** quote the source's own figure and currency, or no figure.

**4. "You joined from X" is easy to get wrong.**
We told a director they had joined from a company they'd left two years earlier. In fact they had returned to a company they'd spent nearly two decades at. On another campaign, 5 of 12 "you joined in [month]" emails went to people who had been promoted internally.
**Rule:** read the whole career history. Check the start date at the company, not in the role. Look for people who came back. If in doubt, leave the career claim out.

**5. People leave faster than databases notice.**
On one carefully built list, 58 of 489 people had moved or were on their way out within six weeks, and 12 more had gone that two sources still showed as current. A provider kept a finance director at their old company four months after they'd left. Leavers' email addresses often keep verifying for years.
**Rule:** check two sources and compare dates, at build time and again the week you send.

## Research

**6. The "research" was the provider's own blurb.**
On one campaign, all 13 test leads had research attached and not one had a fact you could open an email with: it was the list source's one-line description. The model filled the gap with market commentary, which is exactly what generic copy is.
**Rule:** read the company's own website, including the case study and client pages, and extract named clients and sectors. It costs about half a penny a company. The fix was better facts, not better copywriting.

**7. One industry word in a shared prompt broke another campaign.**
A research prompt opened with "fintech". On a cyber security campaign that told the model a set of security firms were fintechs. It refused, and 128 companies came back blank.
**Rule:** prompts shared across campaigns stay free of any one industry's vocabulary.

**8. An empty result was saved as "research".**
One extraction returned a neat object with every field blank. It was saved, so nothing fell back and nothing retried, and the lead was worse off than before.
**Rule:** an empty result is a failure. Retry or fall back.

## Copy

**9. The word counter couldn't see spintax.**
The counter removed spintax blocks before counting, so a 96-word email measured 59 and passed. One campaign went live with 1,259 of 1,363 emails over the cap.
**Rule:** count the longest path through the spintax. After any change to a checker, re-check the copy that has already been sent.

**10. Copy rules lived in more than one place.**
For weeks, most copy came from one-off scripts with their own prompts, so every correction to the main rules failed to reach it.
**Rule:** one rules file, read by every prompt that writes copy.

**11. A cheaper model copied the bad examples.**
Switching copy to a small model saved almost nothing more, and it reproduced a line that appeared in the brief only as a REJECTED example.
**Rule:** the strong model writes copy; small models classify and extract.

**12. The AI judge wanted us to give the product away.**
An AI "would I reply?" score moved about half a point across four real improvements, and every time its advice was to put the paid deliverable in the first email.
**Rule:** judge copy on real replies and a human read.

## Cost

**13. Improving the engine during a client build.**
A campaign that should have cost about $65 cost £170, because the engine was being improved while the campaign ran through it, and every test run was billed to the campaign.
**Rule:** ship on the engine that works. Improve it afterwards on a 20-lead test set.

**14. Rebuilding everything to fix a few.**
Each "finish the rest" run regenerated the leads that were already fine. That was the largest single waste on that build.
**Rule:** filter to the failing rows before any rebuild.

**15. Prompt caching in batch mode cost double what it saved.**
Batch requests are processed together, so every one misses the cache and pays to write its own copy: 12 million cache-write tokens against 5 million reads in one day.
**Rule:** cache sequential calls, batch everything else, and only trust a saving measured on a warm cache.

**16. Re-buying stored data.**
A rebuild re-fetched every company signal, about 21,000 credits, without one error or warning. Another build made 22,000 calls asking again for data an earlier step had just bought.
**Rule:** check the table first, print "reusing N, looking up M", and ask each provider once per company.

**17. Fixes tested at full scale.**
Three separate 1,725-lead runs produced nothing: a missing setting, a request that was too large, an empty balance. Each would have shown up on 20 leads.
**Rule:** 2 leads, then 5 read by a human, then scale.

**18. A run that hung for five and a half hours.**
Node's `fetch` has no timeout by default, so a connection that never answered looked exactly like progress.
**Rule:** a timeout on every call, a heartbeat on every long loop.

## Sending

**19. Deleting a HeyReach list killed the campaign.**
We deleted a campaign's list to clear its leads, and the campaign could never be resumed.
**Rule:** make a new list, point the campaign at it, then delete the old one.

**20. A LinkedIn message that said "n/a".**
A voice-note step failed and the platform sent that step's backup text, a placeholder, to a CFO. Every check passed, because they compared what we loaded, not what was sent.
**Rule:** every backup is a real message, and something watches what is actually sent.

**21. Follow-ups that went to ourselves.**
An email API "reply" goes to the sender of the message it replies to, and that was us, so 33 follow-ups landed in our own mailboxes.
**Rule:** test any new sending path on your own inbox, then read back the first real send.

**22. Resuming a long-paused LinkedIn campaign ended almost everyone.**
The "not accepted after 20 days, end" rule fired on resume for every old invite: 489 of 503 people were finished within six hours.
**Rule:** before resuming anything paused for over a week, count the pending invites and their age, and move them to a fresh campaign first.

**23. A push that said "Eligible: 0".**
A script read the default database and an earlier campaign's LinkedIn senders, and quietly did nothing.
**Rule:** every script takes its credentials, database and senders from the campaign config.

**24. A mail filter refused most of our new domains.**
Same age, same set-up, same copy: one enterprise gateway refused 5 of 8 domains and accepted 3.
**Rule:** test a domain against a filter with a handful of sends before it carries volume there.
