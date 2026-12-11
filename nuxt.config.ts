import { defineNuxtConfig } from 'nuxt/config'
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
    modules: [],
    css: ['~/assets/css/main.css'],
    experimental: {
        appManifest: false,
    },
    runtimeConfig: {
        public: {
            apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost',
            wsBase: process.env.NUXT_PUBLIC_WS_BASE || 'ws://localhost',
            discordClientId: process.env.NUXT_PUBLIC_DISCORD_CLIENT_ID || '988840106938990632',
            redirectUri: process.env.NUXT_PUBLIC_REDIRECT_URI || 'http://localhost:3000/login',
        }
    },
    app: {
        head: {
            title: 'Custom — Discord Bot Dashboard',
            meta: [
                { name: 'theme-color', content: '#fffdf2' },
                { name: 'description', content: 'Discord bot dashboard for Moderation, AutoMod, Cases, and Activity Leaderboards.' }
            ],
            link: [
                { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
                { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
                { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
                { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
                { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
                { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
                {
                    rel: 'stylesheet',
                    href: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400;500&display=swap'
                }
            ]
        }
    },
    vite: {
        plugins: [
            tailwindcss(),
        ],
    },
    nitro: {
        routeRules: {
            "/servers/**": { ssr: false },
            "/login": { ssr: false },
            "/docs": { redirect: "/support" },
            "/documentation": { redirect: "/support" },
        }
    },
    compatibilityDate: "2025-06-18"
})
