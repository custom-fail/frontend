---
title: Levels & Leaderboards
description: Configure XP per message, cooldowns, daily/weekly leaderboards, and /top commands.
section: Activity
sectionOrder: 3
order: 1
---

# Levels & Leaderboards

Custom includes two separate activity modules in the dashboard sidebar: **Levels** and **Leaderboards**.

## Levels (XP)

Enable **XP & leveling** under **Levels** to reward active chat participation:

- **Min XP per message** (`0–255`): Minimum random XP awarded.
- **Max XP per message** (`0–255`): Maximum random XP awarded.
- **Cooldown (seconds)**: Minimum time between XP awards for the same member to prevent spam farming.

## Leaderboards (Top)

Enable **Top leaderboards** under **Leaderboards** to track daily and weekly rankings:

- **Daily leaderboard**: Enables `/top day all` and `/top day me`.
- **Weekly leaderboard**: Enables `/top week all` and `/top week me`.
- **Leaderboard webhook URL**: Optional Discord webhook URL where Custom posts periodic leaderboard recaps.

> **Note:** Make sure to toggle the `/top` slash commands you want on the **Leaderboards** page and click **Sync commands** after saving.
