---
title: Moderation
description: Configure moderation commands, mute modes, logging, DM notifications, and context menus.
section: Moderation
sectionOrder: 2
order: 1
---

# Moderation

The Moderation module provides slash commands, right-click user context menus, DM notifications, and log embeds. See [Commands & Context Menus](/support/commands) for the full list of commands, arguments, and default permissions.

## Duration formats

Commands that accept a `duration` option support natural time units such as:

```text
30s
10m
2 hours
1 week
```

## Mute modes

Under **Moderation → Mute behavior**, you can choose how mutes work on your server:

1. **Depends on command** — Enables both `/timeout` and `/mute` independently.
2. **Timeout only** — Uses Discord's built-in timeout via `/timeout`.
3. **Mute role** — Uses a custom role via `/mute` (select the **Mute role** in the dashboard).

## Logging & integrations

- **Moderation logs channel**: Channel where moderation case embeds are posted.
- **Right-click context menus**: Registers quick user actions in Discord's **Apps** menu for enabled commands.
- **DM user on case**: Sends punished members a Direct Message containing the reason and details.
- **Native support**: Tracks native Discord moderation actions in audit logs.
