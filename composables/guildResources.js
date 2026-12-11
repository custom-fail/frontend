const formatRoleColor = (color) => {
  if (!color || Number(color) === 0) return null
  return `#${Number(color).toString(16).padStart(6, '0')}`
}

const STRING_KIND_MAP = {
  GuildText: 0,
  GuildVoice: 2,
  GuildCategory: 4,
  GuildAnnouncement: 5,
  GuildNews: 5,
  AnnouncementThread: 10,
  PublicThread: 11,
  PrivateThread: 12,
  GuildStageVoice: 13,
  GuildForum: 15,
  GuildMedia: 16,
}

const normalizeChannelKind = (kind) => {
  if (typeof kind === 'number') return kind
  if (typeof kind === 'string') {
    if (/^\d+$/.test(kind)) return Number(kind)
    if (kind in STRING_KIND_MAP) return STRING_KIND_MAP[kind]
  }
  return 0
}

const CHANNEL_ICON = {
  0: 'tag',
  2: 'volume',
  5: 'campaign',
  10: 'campaign',
  11: 'tag',
  12: 'tag',
  13: 'podcasts',
  15: 'forum',
  16: 'forum',
}

export const buildRoleOptions = (cachedRoles = [], guildId = null, { includeEveryone = false } = {}) => {
  if (!Array.isArray(cachedRoles)) return []

  const normalized = cachedRoles.map((role) => {
    if (typeof role === 'string' || typeof role === 'number') {
      const id = String(role)
      return {
        value: id,
        label: `Role ${id}`,
        prefix: '@',
        color: null,
        position: 0,
        meta: '',
        managed: false,
      }
    }
    const id = String(role.id)
    return {
      value: id,
      label: role.name || `Role ${id}`,
      prefix: '@',
      color: formatRoleColor(role.color),
      position: role.position ?? 0,
      meta: role.managed ? 'Bot' : '',
      managed: Boolean(role.managed),
    }
  })

  return normalized
    .filter((r) => {
      if (includeEveryone) return true
      if (r.label === '@everyone') return false
      if (guildId && r.value === String(guildId)) return false
      return true
    })
    .sort((a, b) => b.position - a.position)
}

export const buildChannelOptions = (cachedChannels = [], { rulesChannelId = null } = {}) => {
  if (!Array.isArray(cachedChannels)) return []

  const categories = new Map()
  for (const ch of cachedChannels) {
    if (ch && typeof ch === 'object' && normalizeChannelKind(ch.kind) === 4) {
      categories.set(String(ch.id), ch.name || '')
    }
  }

  return cachedChannels
    .filter((ch) => {
      if (!ch) return false
      if (typeof ch === 'string' || typeof ch === 'number') return true
      const kind = normalizeChannelKind(ch.kind)
      if (kind === 4) return false
      return true
    })
    .map((ch) => {
      if (typeof ch === 'string' || typeof ch === 'number') {
        const id = String(ch)
        return {
          value: id,
          label: `channel-${id}`,
          icon: 'tag',
          meta: '',
          position: 0,
        }
      }
      const id = String(ch.id)
      const kind = normalizeChannelKind(ch.kind)
      const isRules = Boolean(rulesChannelId && id === String(rulesChannelId))
      const parentName = ch.parent_id ? categories.get(String(ch.parent_id)) || '' : ''
      return {
        value: id,
        label: ch.name || `channel-${id}`,
        icon: isRules ? 'rules' : CHANNEL_ICON[kind] || 'tag',
        meta: parentName,
        position: ch.position ?? 0,
      }
    })
    .sort((a, b) => a.position - b.position)
}
