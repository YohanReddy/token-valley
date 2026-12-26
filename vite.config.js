import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({ plugins: [viteSingleFile()], server: { port: 5188, strictPort: true }, build: { chunkSizeWarningLimit: 4000 } })
