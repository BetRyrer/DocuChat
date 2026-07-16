import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // écoute sur 0.0.0.0 — nécessaire pour être accessible depuis l'hôte quand Vite tourne dans Docker
    port: 5173,
  },
})
