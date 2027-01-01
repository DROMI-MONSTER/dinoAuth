import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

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
            '/sign-in': {
                target: 'http://localhost:3000',
                changeOrigin: true,
                bypass(request) {
                    if (request.method === 'GET') return request.url
                },
                configure(proxy) {
                    proxy.on('proxyRes', (proxyResponse, request) => {
                        const location = proxyResponse.headers.location
                        const isRedirect = [301, 302, 303, 307, 308].includes(
                            proxyResponse.statusCode ?? 0,
                        )

                        if (
                            request.method === 'POST' &&
                            request.url === '/sign-in' &&
                            isRedirect &&
                            location
                        ) {
                            proxyResponse.statusCode = 200
                            proxyResponse.statusMessage = 'OK'
                            proxyResponse.headers['x-dinoauth-redirect'] = location
                            delete proxyResponse.headers.location
                        }
                    })
                },
            },
            '/sign-up': {
                target: 'http://localhost:3000',
                changeOrigin: true,
                bypass(request) {
                    if (request.method === 'GET') return request.url
                },
            },
            '/oauth': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
            '/.well-known/openid-configuration': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
            '/.well-known/jwks.json': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
        },
    },
})
