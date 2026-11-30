import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // agar react hai toh
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})