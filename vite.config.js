import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Ganti '/shipflow/' sesuai nama repositori GitHub Anda.
export default defineConfig({ plugins: [react()], base: '/shipflow/' })
