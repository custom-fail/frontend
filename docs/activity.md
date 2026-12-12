---
title: Leaderboards
description: Track daily and weekly message counts, send regular webhook summaries, and configure /top commands.
section: Activity
sectionOrder: 3
order: 1
---

# Leaderboards

The **Leaderboards** module counts messages sent by server members to build daily and weekly activity rankings, and can automatically post regular summary messages via webhook.

## Configuration

Enable **Top leaderboards** under **Leaderboards** in your server dashboard:

- **Daily leaderboard**: Counts messages per day and enables `/top day all` and `/top day me`.
- **Weekly leaderboard**: Counts messages per week and enables `/top week all` and `/top week me`.
- **Leaderboard webhook URL**: Optional Discord webhook URL where Custom posts regular leaderboard summary messages.

## Slash commands

| Command | Description |
| --- | --- |
| `/top day all` | Shows the top 3 most active members for today. |
| `/top day me` | Shows your current rank and message count for today. |
| `/top week all` | Shows the top 3 most active members for this week. |
| `/top week me` | Shows your current rank and message count for this week. |

> **Note:** Toggle the `/top` slash commands you want on the **Leaderboards** page, save your changes, and click **Sync commands** so Discord reflects the update.
