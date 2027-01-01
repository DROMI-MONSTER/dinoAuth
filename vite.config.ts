import { fileURLToPath, URL } from 'node:url'
import { env } from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const API_TARGET = env.DINOAUTH_API_TARGET ?? 'https://dinoapi.anshdaerrox.me'
const API_ORIGIN = new URL(API_TARGET).origin

function toBrowserRedirect(location: string) {
    const destination = new URL(location, `${API_TARGET}/`)
    if (destination.origin !== API_ORIGIN) return location
    return `${destination.pathname}${destination.search}${destination.hash}`
}

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    server: {
        port: 3000,
        strictPort: true,
        proxy: {
            '/_api': {
                target: API_TARGET,
                changeOrigin: true,
                cookieDomainRewrite: '',
                rewrite(path) {
                    return path.replace(/^\/_api/, '')
                },
                configure(proxy) {
                    proxy.on('proxyRes', (proxyResponse, request) => {
                        const location = proxyResponse.headers.location
                        const requestPath = request.url?.split('?')[0]?.replace(/^\/_api/, '')
                        const isRedirect = [301, 302, 303, 307, 308].includes(
                            proxyResponse.statusCode ?? 0,
                        )

                        if (
                            request.method === 'POST' &&
                            requestPath === '/sign-in' &&
                            isRedirect &&
                            location
                        ) {
                            proxyResponse.statusCode = 200
                            proxyResponse.statusMessage = 'OK'
                            proxyResponse.headers['x-dinoauth-redirect'] = toBrowserRedirect(location)
                            delete proxyResponse.headers.location
                        }
                    })
                },
            },
            '/sign-in': {
                target: API_TARGET,
                changeOrigin: true,
                cookieDomainRewrite: '',
                bypass(request) {
                    if (request.method === 'GET') return request.url
                },
                configure(proxy) {
                    proxy.on('proxyRes', (proxyResponse, request) => {
                        const location = proxyResponse.headers.location
                        const requestPath = request.url?.split('?')[0]?.replace(/^\/_api/, '')
                        const isRedirect = [301, 302, 303, 307, 308].includes(
                            proxyResponse.statusCode ?? 0,
                        )

                        if (
                            request.method === 'POST' &&
                            requestPath === '/sign-in' &&
                            isRedirect &&
                            location
                        ) {
                            proxyResponse.statusCode = 200
                            proxyResponse.statusMessage = 'OK'
                            proxyResponse.headers['x-dinoauth-redirect'] = toBrowserRedirect(location)
                            delete proxyResponse.headers.location
                        }
                    })
                },
            },
            '/sign-up': {
                target: API_TARGET,
                changeOrigin: true,
                cookieDomainRewrite: '',
                bypass(request) {
                    if (request.method === 'GET') return request.url
                },
            },
            '/oauth': {
                target: API_TARGET,
                changeOrigin: true,
                cookieDomainRewrite: '',
            },
            '/me': {
                target: API_TARGET,
                changeOrigin: true,
                cookieDomainRewrite: '',
            },
            '/logout': {
                target: API_TARGET,
                changeOrigin: true,
                cookieDomainRewrite: '',
            },
            '/.well-known/openid-configuration': {
                target: API_TARGET,
                changeOrigin: true,
            },
            '/.well-known/jwks.json': {
                target: API_TARGET,
                changeOrigin: true,
            },
        },
    },
})
