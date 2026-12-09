---
title: AutoMod
description: Automate scam link blocking, invite filtering, caps limits, and custom regex rules.
section: Moderation
sectionOrder: 2
order: 2
---

# AutoMod

Custom's AutoMod evaluates messages in real time against your server's rules and executes actions automatically.

## Rule presets

On the **AutoMod** page, you can add starter rules with one click:

- **Scam Links** — Detects flagged phishing and scam URLs.
- **Discord Invites** — Deletes unauthorized Discord server invite links.
- **Excessive Caps** — Filters messages with a high percentage of uppercase characters.
- **Mass Mentions** — Catches spammy multi-line or mass-mention messages.

## Custom Rule Builder

Open the **Rule builder** to create up to 12 custom rules. Each rule has:

- **Name & Reason**: Shown in moderation logs and user DMs.
- **Check on message edit**: Re-runs the rule whenever a member edits an existing message.
- **Checks (Triggers)**:
  - `FlaggedScamLink` — Matches known malicious domains.
  - `CapsLock` — Triggers when uppercase percentage falls within `min`–`max`.
  - `Invites` — Blocks Discord invites except codes listed in `allowed_invites`.
  - `TextLines` — Checks line count and line length.
  - `Regex` — Matches (or inverts) a regular expression pattern.
- **Actions**: `DeleteMessage`, `SendLogs`, `DirectMessage`, `Timeout` (with duration in seconds), `Kick`, and `Ban`.

## Global ignore rules

You can bypass AutoMod for specific **Channel IDs**, **Role IDs**, or **User IDs**. Switch **Channel mode** between:

- **Blacklist** — Ignore the listed channels.
- **Whitelist** — Only run AutoMod inside the listed channels.
