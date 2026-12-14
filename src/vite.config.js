import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
    root: 'resources',
    plugins: [react()],
    server: {
        open: process.env.IS_DOCKER !== 'true',
        hmr: true,
        host: true,
        port: process.env.IS_DOCKER === 'true' ? 5172 : 5173
    },
    resolve: {
        alias: {
            '@fa': path.resolve(__dirname, 'node_modules/@fortawesome/fontawesome-free')
        }
    },
    build: {
        outDir: '../public',
        emptyOutDir: true,
        manifest: true,
        rollupOptions: {
            input: {
                index: path.resolve(__dirname, 'resources/index.html'),
                login: path.resolve(__dirname, 'resources/login.html'),
                users: path.resolve(__dirname, 'resources/users.html'),
                profile: path.resolve(__dirname, 'resources/profile.html'),
                picture: path.resolve(__dirname, 'resources/picture.html'),
                addresses: path.resolve(__dirname, 'resources/addresses.html'),
                courses: path.resolve(__dirname, 'resources/courses.html'),
                enrollments: path.resolve(__dirname, 'resources/enrollments.html'),
                search: path.resolve(__dirname, 'resources/search.html'),
                chat: path.resolve(__dirname, 'resources/chat.html')
            },
            output: {
                assetFileNames: 'assets/[name].[hash][extname]',
                entryFileNames: 'assets/[name].[hash].js',
                chunkFileNames: 'assets/[name].[hash].js'
            }
        }
    }
})
