---
title: Moderation
description: Configure /timeout, /mute, /warn, /kick, /ban, /clear, mute modes, and context menus.
section: Moderation
sectionOrder: 2
order: 1
---

# Moderation

The Moderation module provides slash commands, right-click user context menus, DM notifications, and log embeds.

## Slash commands

- `/timeout member duration reason` — Applies Discord's native timeout to a member.
- `/mute member duration reason` — Assigns your configured Mute Role to a member.
- `/warn member reason` — Records an official warning case.
- `/kick member reason` — Removes a member from the server.
- `/ban member duration reason` — Bans a member permanently or temporarily.
- `/clear amount author filter` — Deletes up to `600` messages, optionally filtered by author or content type (`system`, `attachments`, `stickers`, `embeds`, `bots`).

### Duration formats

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
3. **Mute role** — Uses a custom role via `/mute` (configure the **Mute role ID** in the dashboard).

## Logging & integrations

- **Moderation logs channel ID**: Channel snowflake where moderation case embeds are posted.
- **Right-click context menus**: Registers `Timeout`, `Mute`, `Warn`, `Kick`, and `Ban` in Discord's user Apps menu for enabled commands.
- **DM user on case**: Sends punished members a Direct Message containing the reason and details.
- **Native support**: Tracks native Discord moderation actions in audit logs.
