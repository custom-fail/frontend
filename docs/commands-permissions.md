---
title: Commands & Permissions
description: How slash command registration, visibility, and Discord role overrides work.
section: Getting Started
sectionOrder: 1
order: 2
---

# Commands & Permissions

Custom registers **guild-scoped slash commands** tailored to your server's configuration. Disabled commands are not registered at all, keeping your Discord command picker clean.

## Default Discord permissions

Each moderation command requires the matching Discord permission by default:

| Command | Default Permission |
| --- | --- |
| `/timeout`, `/mute`, `/warn` | Moderate Members |
| `/kick` | Kick Members |
| `/ban` | Ban Members |
| `/clear` | Manage Messages |
| `/case ...` | Moderate Members |
| `/top ...` | Everyone |

## Customizing role & channel access

To override which roles or channels can use specific commands:

1. Open **Server Settings** in Discord.
2. Go to **Integrations → Bots and Apps → Custom**.
3. Select any command to allow or restrict specific roles, channels, or members.

> **Tip:** After enabling or disabling commands in the dashboard, save your changes and click **Sync commands** in the top-right corner so Discord reflects the update.
