import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { pageEditor } from './page-editor-server.mjs'

export default defineConfig({
  plugins: [react(), tailwindcss(), pageEditor()],
})
