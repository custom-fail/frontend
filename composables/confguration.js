import { createPatch, applyPatch } from 'rfc6902'
import { ref, watch } from 'vue'

const cloneDeep = (obj) => JSON.parse(JSON.stringify(obj))

const canonicalize = (value) => {
    if (Array.isArray(value)) {
        return value.map(canonicalize)
    }
    if (value !== null && typeof value === 'object') {
        const sorted = {}
        for (const key of Object.keys(value).sort()) {
            sorted[key] = canonicalize(value[key])
        }
        return sorted
    }
    return value
}

const canonicalStringify = (value) => JSON.stringify(canonicalize(value))

const calculateConfig = (changes, savedConfig) => {
    const config = cloneDeep(savedConfig)
    if (Array.isArray(changes) && changes.length > 0) {
        const combinedChanges = changes.flatMap((patch) => patch.changes || [])
        if (combinedChanges.length > 0) {
            applyPatch(config, combinedChanges)
        }
    }
    return config
}

let activeSocket = null
let activeGuildId = null
let activeState = null
let activePromise = null
let stopWatcher = null
let reconnectTimer = null
let intentionalClose = false

export const closeGuildConnection = () => {
    intentionalClose = true
    if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
    }
    if (stopWatcher) {
        stopWatcher()
        stopWatcher = null
    }
    if (activeSocket) {
        try {
            activeSocket.close()
        } catch {}
        activeSocket = null
    }
    activeGuildId = null
    activeState = null
    activePromise = null
}

const createGuildConnection = (guildID, wsBase) => {
    closeGuildConnection()
    intentionalClose = false
    activeGuildId = guildID

    const config = ref({})
    const guildInfo = ref({
        oauth2: null,
        cached: null,
        sessionId: null,
    })
    const users = ref([])
    const usersData = ref({})
    const pendingChanges = ref([])
    const isSaved = ref(true)
    const isSynced = ref(true)
    const isSyncing = ref(false)
    const isSaving = ref(false)
    const isReady = ref(false)
    const isLoading = ref(true)
    const connectionState = ref('connecting')
    const reconnectAttempt = ref(0)
    const lastError = ref(null)

    let isApplyingRemote = false
    let lastSnapshot = null
    let pendingPatches = []
    let changeSeq = 0
    let resolveInitial = null
    let rejectInitial = null
    let initialSettled = false

    const normalizeChangeEntry = (entry, currentSessionId) => {
        if (!entry) return null
        const ops = Array.isArray(entry.changes) ? entry.changes : Array.isArray(entry) ? entry : []
        if (ops.length === 0) return null
        const localUserId = localStorage.getItem('userId') || null
        const entrySession = entry.session_id ?? entry.sessionId ?? null
        const rawAuthor = entry.user ?? entry.author ?? null
        const entryUserId =
            entry.user_id ??
            entry.userId ??
            entry.author_id ??
            entry.authorId ??
            (rawAuthor && typeof rawAuthor === 'object' ? rawAuthor.id : null) ??
            null
        const isSelf = Boolean(
            (entrySession && currentSessionId && entrySession === currentSessionId) ||
            (entryUserId && localUserId && String(entryUserId) === String(localUserId))
        )
        return {
            id: ++changeSeq,
            userId: entryUserId ? String(entryUserId) : null,
            sessionId: entrySession,
            author: rawAuthor,
            isSelf,
            changes: cloneDeep(ops),
        }
    }

    const sendAction = (action, data = undefined) => {
        if (!activeSocket || activeSocket.readyState !== WebSocket.OPEN) return false
        const payload = data !== undefined ? { action, data } : { action }
        activeSocket.send(JSON.stringify(payload))
        return true
    }

    const save = () => {
        isSaving.value = true
        const sent = sendAction('ApplyChanges')
        if (!sent) isSaving.value = false
    }

    const syncCommands = () => {
        isSyncing.value = true
        const sent = sendAction('SynchronizeCommands')
        if (!sent) isSyncing.value = false
    }

    const connectSocket = () => {
        if (intentionalClose || activeGuildId !== guildID) return

        if (reconnectTimer) {
            clearTimeout(reconnectTimer)
            reconnectTimer = null
        }

        if (activeSocket) {
            try {
                activeSocket.close()
            } catch {}
            activeSocket = null
        }

        const query = new URLSearchParams({
            'User-Id': localStorage.getItem('userId') || '',
            Authorization: localStorage.getItem('token') || '',
        })

        const url = `${wsBase}/guilds/${guildID}?${query.toString()}`
        const ws = new WebSocket(url)
        activeSocket = ws

        ws.addEventListener('open', () => {
            if (activeSocket !== ws) return
            connectionState.value = 'connected'
            reconnectAttempt.value = 0
            lastError.value = null
        })

        ws.addEventListener('message', (event) => {
            if (activeSocket !== ws) return
            let message
            try {
                message = JSON.parse(event.data)
            } catch (err) {
                console.error('Invalid JSON from WebSocket:', err)
                return
            }

            if (message.action === 'Initialization') {
                const { oauth2, cached, session_id, saved_config, changes, users: initUsers, users_data: initUsersData, is_synced } = message.data

                guildInfo.value = {
                    oauth2,
                    cached,
                    sessionId: session_id,
                }
                users.value = initUsers || []
                usersData.value = initUsersData || {}

                isApplyingRemote = true
                const initial = calculateConfig(changes, saved_config)
                config.value = initial
                lastSnapshot = cloneDeep(initial)
                pendingPatches = []
                pendingChanges.value = (changes || [])
                    .map((entry) => normalizeChangeEntry(entry, session_id))
                    .filter(Boolean)
                isSaved.value = (changes?.length || 0) === 0
                if (is_synced !== undefined) {
                    isSynced.value = Boolean(is_synced)
                }
                isApplyingRemote = false

                isReady.value = true
                isLoading.value = false
                connectionState.value = 'connected'
                reconnectAttempt.value = 0

                if (!stopWatcher) {
                    stopWatcher = watch(
                        config,
                        (newVal) => {
                            if (isApplyingRemote || !lastSnapshot) return
                            const nextSnapshot = cloneDeep(newVal)
                            const patch = createPatch(lastSnapshot, nextSnapshot)
                            lastSnapshot = nextSnapshot
                            if (patch.length > 0) {
                                isSaved.value = false
                                pendingPatches.push(canonicalStringify(patch))
                                pendingChanges.value = [
                                    ...pendingChanges.value,
                                    {
                                        id: ++changeSeq,
                                        userId: localStorage.getItem('userId') || null,
                                        sessionId: guildInfo.value.sessionId,
                                        author: null,
                                        isSelf: true,
                                        changes: cloneDeep(patch),
                                    },
                                ]
                                sendAction('GuildConfigUpdate', patch)
                            }
                        },
                        { deep: true }
                    )
                }

                if (!initialSettled && resolveInitial) {
                    initialSettled = true
                    resolveInitial(state)
                }
            } else if (message.action === 'PushChange') {
                const senderSession = message.data?.session_id ?? message.data?.sessionId
                const isSelfSession = Boolean(
                    senderSession &&
                    guildInfo.value.sessionId &&
                    senderSession === guildInfo.value.sessionId
                )
                const incomingSerialized = message.data?.changes
                    ? canonicalStringify(message.data.changes)
                    : null
                const pendingIdx = incomingSerialized
                    ? pendingPatches.indexOf(incomingSerialized)
                    : -1

                if (isSelfSession || pendingIdx !== -1) {
                    if (pendingIdx !== -1) {
                        pendingPatches.splice(pendingIdx, 1)
                    } else if (isSelfSession && pendingPatches.length > 0) {
                        pendingPatches.shift()
                    }
                    isSaved.value = false
                    return
                }

                isApplyingRemote = true
                if (config.value && message.data?.changes) {
                    const updated = cloneDeep(config.value)
                    applyPatch(updated, message.data.changes)
                    config.value = updated
                    lastSnapshot = cloneDeep(updated)
                    const normalized = normalizeChangeEntry(message.data, guildInfo.value.sessionId)
                    if (normalized) {
                        pendingChanges.value = [...pendingChanges.value, normalized]
                    }
                }
                isSaved.value = false
                isApplyingRemote = false
            } else if (message.action === 'OverwriteConfigurationData') {
                isApplyingRemote = true
                const updated = calculateConfig(message.data.changes, message.data.saved_config)
                config.value = updated
                lastSnapshot = cloneDeep(updated)
                pendingPatches = []
                pendingChanges.value = (message.data.changes || [])
                    .map((entry) => normalizeChangeEntry(entry, guildInfo.value.sessionId))
                    .filter(Boolean)
                isSaved.value = (message.data.changes?.length || 0) === 0
                isSynced.value = Boolean(message.data.is_synced)
                isSaving.value = false
                isApplyingRemote = false
            } else if (message.action === 'OverwriteUsers') {
                if (Array.isArray(message.data)) {
                    users.value = message.data
                } else if (message.data && typeof message.data === 'object') {
                    users.value = message.data.users || []
                    if (message.data.users_data) {
                        usersData.value = message.data.users_data
                    }
                }
            } else if (message.action === 'OverwriteIsSynced') {
                isSynced.value = Boolean(message.data)
                isSyncing.value = false
            }
        })

        ws.addEventListener('error', () => {
            if (activeSocket !== ws) return
            if (!isReady.value) {
                connectionState.value = 'error'
                isLoading.value = false
                lastError.value = 'Could not connect to the server configuration stream.'
                if (!initialSettled && rejectInitial) {
                    initialSettled = true
                    rejectInitial(new Error('WebSocket connection failed'))
                }
            }
        })

        ws.addEventListener('close', (event) => {
            if (activeSocket !== ws || intentionalClose) return

            if (isReady.value) {
                connectionState.value = 'reconnecting'
                reconnectAttempt.value += 1
                const delay = Math.min(2000 * reconnectAttempt.value, 6000)
                reconnectTimer = setTimeout(() => {
                    connectSocket()
                }, delay)
            } else {
                connectionState.value = 'disconnected'
                isLoading.value = false
                lastError.value = event.reason || 'Connection closed before the server finished loading.'
                if (!initialSettled && rejectInitial) {
                    initialSettled = true
                    rejectInitial(new Error(lastError.value))
                }
            }
        })
    }

    const reconnectNow = () => {
        if (isReady.value) {
            connectionState.value = 'reconnecting'
            connectSocket()
            return state
        }
        return createGuildConnection(guildID, wsBase)
    }

    const state = {
        config,
        guildInfo,
        users,
        usersData,
        pendingChanges,
        isSaved,
        isSynced,
        isSaving,
        isSyncing,
        isReady,
        isLoading,
        connectionState,
        reconnectAttempt,
        lastError,
        save,
        syncCommands,
        reconnect: reconnectNow,
    }

    activeState = state

    activePromise = new Promise((resolve, reject) => {
        resolveInitial = resolve
        rejectInitial = reject
        connectSocket()
    })

    activePromise.catch(() => {})

    return state
}

const resolveGuildId = (route) => {
    const paramId = route.params?.id
    if (paramId && paramId !== 'undefined') return String(paramId)
    const match = route.path?.match(/^\/servers\/([^/]+)/)
    if (match?.[1] && !['undefined', 'setup'].includes(match[1])) return match[1]
    return null
}

export const useGuildConfigSync = () => {
    const route = useRoute()
    const guildID = resolveGuildId(route)
    const { wsBase } = useRuntimeConfig().public

    if (!guildID) {
        throw new Error('Missing guildID in route params')
    }

    if (activeSocket && activeGuildId === guildID && activeState) {
        return activeState
    }

    return createGuildConnection(guildID, wsBase)
}

export const useGuildConfig = async () => {
    const route = useRoute()
    const guildID = resolveGuildId(route)
    const { wsBase } = useRuntimeConfig().public

    if (!guildID) {
        throw new Error('Missing guildID in route params')
    }

    if (!activeSocket || activeGuildId !== guildID || !activePromise) {
        createGuildConnection(guildID, wsBase)
    }

    return activePromise
}
