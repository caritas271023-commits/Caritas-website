import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { localEditor } from './server/local-editor.mjs'

export default defineConfig({
  plugins: [react(), tailwindcss(), localEditor()],
})
