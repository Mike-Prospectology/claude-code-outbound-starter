---
name: check-copy
description: Check cold email and LinkedIn copy against the hard rules and the judgement rules in docs/copy-rules.md. Reports every failure with the line it fails on and a suggested fix. Use on any draft, or a sample of engine output, before a human reviews it. Changes nothing and sends nothing.
---

# check-copy

Read `docs/copy-rules.md` first. Then check every message you're given.

## 1. Mechanical checks: count, don't estimate

Write and run a short script for these instead of judging by eye. For any message with spintax, expand every path and check each one.

| Check | Limit |
|---|---|
| Words, email | 80 on the longest spintax path (60 is better) |
| Words, LinkedIn | 60 |
| Words, first line | 25 |
| Subject | two words, lowercase, email 1 only |
| Em dashes | none |
| Exclamation marks | none |
| Links, URLs, images | none, in any email |
| Questions | one, at the very end |
| Call ask ("call", "chat", "minutes", "meeting", "calendar") | email 3 only, never on LinkedIn |
| Paragraphs | three sentences at most, a blank line between |
| Sign-off ("Best", "Cheers", "Thanks", a name on the last line) | none |
| Banned words and spam words (copy-rules section 7, commandment 3) | none |
| Sender's company name | none, unless the config allows it |
| Reader's company in the third person ("Acme's team") | none: "your team" |
| Spintax | `{{RANDOM \| a \| b}}` format, no merge field inside a block |
| Merge fields | `{{firstName}}` style, no typed first names |

## 2. Fact checks

For every number, name, date and claim about the reader, find it in the lead's stored fields. Anything you can't find is invented and fails. A date or event must also be inside its freshness window.

## 3. Judgement checks

- **The skip-the-middle test:** read the first line, then the offer. Would a stranger see why we mentioned that fact?
- Does the "so what" talk about what THIS person is measured on?
- Does each email use a different angle and a different proof point?
- Is every guess softened ("I'd guess", "might")? Is anything stated as fact that is really a guess?
- Would you say each sentence out loud to a stranger? Any jargon, metaphor or analyst voice?
- Do emails 2 and 3 open differently from email 1? Any "just following up"?
- Does the call to action offer a specific thing?

## Output

A table per message: rule, pass or fail, the exact text that fails, and a suggested fix. End with an overall verdict: ready for a human to read, or needs rewriting.

If you are checking engine output, finish by listing which failures `validate.js` should have caught. A mechanical failure that reached you is a gap in the validator, so fix it there once and not message by message.
