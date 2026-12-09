---
title: Cases
description: Track, inspect, edit, and remove moderation punishment history with /case commands.
section: Moderation
sectionOrder: 2
order: 3
---

# Cases

Every moderation action executed through Custom creates a numbered **case** stored for your server.

## Available subcommands

All case commands are grouped under `/case`:

| Subcommand | Options | Description |
| --- | --- | --- |
| `/case details` | `number` | Shows full details for a specific case number. |
| `/case edit` | `number`, `reason` | Updates the reason text on an existing case (up to 512 chars). |
| `/case last` | `member` | Displays the most recent punishment a member received. |
| `/case list` | `member`, `page?`, `type?` | Lists paginated punishment history (`mutes`, `warns`, `kicks`, `bans`). |
| `/case remove` | `number` | Removes a case from a member's history. |

Enable or disable individual subcommands under **Cases** in your server dashboard, then save and sync commands.
