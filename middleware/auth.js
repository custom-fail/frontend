export default defineNuxtRouteMiddleware(async (to) => {
    if (import.meta.server) return
    const { authenticated } = await useAuth()
    const { getLoginUrl } = useAuthHelpers()

    if (!authenticated) {
        localStorage.setItem('redirectTo', to.fullPath)
        return navigateTo(getLoginUrl(), { external: true })
    }
})
