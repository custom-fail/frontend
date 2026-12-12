---
title: Command Permissions
description: How slash command registration, visibility, and Discord role overrides work.
section: Getting Started
sectionOrder: 1
order: 2
---

# Command Permissions

Custom registers **guild-scoped slash commands** tailored to your server's configuration. Disabled commands are not registered at all, keeping your Discord command picker clean.

Each command ships with sensible default Discord permissions — see the [Commands & Context Menus](/support/commands) reference for the default permission of every command.

## Customizing role & channel access

To override which roles or channels can use specific commands:

1. Open **Server Settings** in Discord.
2. Go to **Integrations → Bots and Apps → Custom**.
3. Select any command to allow or restrict specific roles, channels, or members.

> **Tip:** After enabling or disabling commands in the dashboard, save your changes and click **Sync commands** in the top-right corner so Discord reflects the update.
