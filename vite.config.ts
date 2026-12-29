import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' + điều hướng bằng #/... nên web chạy được ở mọi đường dẫn (GitHub Pages hay tên miền riêng).
export default defineConfig({ base: './', plugins: [react()] })
