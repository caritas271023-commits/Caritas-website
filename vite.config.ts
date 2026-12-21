import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { localEditor } from './server/local-editor.mjs'
import { photoSizes } from './server/images.mjs'
import { seoFiles } from './server/seo-files.mjs'

export default defineConfig({
  plugins: [react(), tailwindcss(), localEditor(), photoSizes(), seoFiles()],
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        // libraries change rarely, so visitors keep them in their cache when only our pages change
        manualChunks: (id) =>
          /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id) ? 'react' : /node_modules\/(gsap|lenis)\//.test(id) ? 'motion' : undefined,
      },
    },
  },
})
