export const useAuthHelpers = () => {
    const config = useRuntimeConfig()

    const getLoginUrl = () => {
        const params = new URLSearchParams({
            client_id: config.public.discordClientId,
            redirect_uri: config.public.redirectUri,
            response_type: 'code',
            scope: 'identify guilds',
        })
        return `https://discord.com/api/oauth2/authorize?${params.toString()}`
    }

    const getInviteUrl = (guildId = null) => {
        const params = new URLSearchParams({
            client_id: config.public.discordClientId,
            permissions: '8',
            scope: 'bot applications.commands',
        })
        if (guildId) {
            params.set('guild_id', guildId)
            params.set('disable_guild_select', 'true')
        }
        return `https://discord.com/api/oauth2/authorize?${params.toString()}`
    }

    const getAvatarUrl = (user) => {
        if (!user) return null
        if (user.avatar) {
            const ext = user.avatar.startsWith('a_') ? 'gif' : 'png'
            return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`
        }
        const index = user.discriminator && user.discriminator !== '0'
            ? Number(user.discriminator) % 5
            : Number((BigInt(user.id || 0) >> 22n) % 6n)
        return `https://cdn.discordapp.com/embed/avatars/${index}.png`
    }

    const getGuildIconUrl = (id, icon, size = 128) => {
        if (!id || !icon) return null
        const ext = icon.startsWith('a_') ? 'gif' : 'png'
        return `https://cdn.discordapp.com/icons/${id}/${icon}.${ext}?size=${size}`
    }

    const hasManagePermissions = (guild) => {
        if (!guild) return false
        if (guild.owner) return true
        try {
            const perms = BigInt(guild.permissions || '0')
            const ADMINISTRATOR = 1n << 3n
            const MANAGE_GUILD = 1n << 5n
            return (perms & ADMINISTRATOR) !== 0n || (perms & MANAGE_GUILD) !== 0n
        } catch {
            return false
        }
    }

    return {
        getLoginUrl,
        getInviteUrl,
        getAvatarUrl,
        getGuildIconUrl,
        hasManagePermissions,
    }
}

export const useAuth = async () => {
    const userState = useState('auth_user', () => null)
    const authenticatedState = useState('auth_authenticated', () => false)
    const authLoadedState = useState('auth_loaded', () => false)

    if (import.meta.server) {
        return { user: userState.value, authenticated: false }
    }

    if (!authLoadedState.value) {
        const token = localStorage.getItem('token')
        const userId = localStorage.getItem('userId')

        if (!token || !userId) {
            authLoadedState.value = true
            authenticatedState.value = false
            userState.value = null
            return { authenticated: false, user: null }
        }

        const { apiBase } = useRuntimeConfig().public
        try {
            const res = await fetch(`${apiBase}/users/me`, {
                headers: {
                    Authorization: token,
                    'User-Id': userId,
                },
            })

            if (res.status !== 200) {
                localStorage.removeItem('token')
                localStorage.removeItem('userId')
                authLoadedState.value = true
                authenticatedState.value = false
                userState.value = null
                return { authenticated: false, user: null }
            }

            const userData = await res.json()
            userState.value = userData
            authenticatedState.value = true
            authLoadedState.value = true
            return { user: userData, authenticated: true }
        } catch (err) {
            console.error('Failed to verify session:', err)
            return { authenticated: false, user: null }
        }
    }

    return { user: userState.value, authenticated: authenticatedState.value }
}

export const useLogout = () => {
    const userState = useState('auth_user', () => null)
    const authenticatedState = useState('auth_authenticated', () => false)
    const authLoadedState = useState('auth_loaded', () => false)

    return () => {
        if (import.meta.client) {
            localStorage.removeItem('token')
            localStorage.removeItem('userId')
        }
        userState.value = null
        authenticatedState.value = false
        authLoadedState.value = false
        navigateTo('/')
    }
}

export const useLoginControls = () => {
    const { apiBase } = useRuntimeConfig().public
    const userState = useState('auth_user', () => null)
    const authenticatedState = useState('auth_authenticated', () => false)
    const authLoadedState = useState('auth_loaded', () => false)

    const login = async (code) => {
        if (!code) return { ok: false, error: 'Missing OAuth2 code' }
        const params = new URLSearchParams({ code })

        try {
            const res = await fetch(`${apiBase}/login?${params.toString()}`)
            if (res.status !== 200) {
                const text = await res.text()
                return { ok: false, error: text || `Login failed (${res.status})` }
            }

            const { user, token } = await res.json()
            userState.value = user
            authenticatedState.value = true
            authLoadedState.value = true

            localStorage.setItem('token', token)
            localStorage.setItem('userId', user.id)
            return { ok: true, user }
        } catch (err) {
            return { ok: false, error: err?.message || 'Network error while connecting to backend' }
        }
    }

    const listen = () => {
        const bc = new BroadcastChannel('login')
        bc.onmessage = (msg) => {
            bc.close()
            login(msg.data)
        }
    }

    const getGuilds = async () => {
        const token = localStorage.getItem('token')
        const userId = localStorage.getItem('userId')
        const res = await fetch(`${apiBase}/guilds`, {
            headers: {
                Authorization: token || '',
                'User-Id': userId || '',
            },
        })

        if (res.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('userId')
            authenticatedState.value = false
            authLoadedState.value = false
            throw new Error('UNAUTHORIZED')
        }

        if (res.status !== 200) {
            throw new Error(`Failed to fetch guilds (${res.status})`)
        }

        return await res.json()
    }

    return { login, listen, getGuilds }
}

export const useLoginPopup = () => {
    const { getLoginUrl } = useAuthHelpers()
    return {
        open() {
            window.open(getLoginUrl(), '_blank', 'location=yes,height=670,width=520,scrollbars=yes,status=yes')
        },
    }
}

export const useLoginBroadcast = () => {
    return {
        send() {
            const { query } = useRoute()
            const bc = new BroadcastChannel('login')
            if (query.code) {
                bc.postMessage(query.code)
                bc.close()
                setTimeout(() => window.close(), 1000)
            }
        },
    }
}
