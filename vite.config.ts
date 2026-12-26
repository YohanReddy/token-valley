import { defineConfig, type Plugin, type Rollup } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { logo, coin } from './src/hud.ts'

// The loading screen is plain HTML, so its artwork is drawn at build time.
const artwork: Plugin = { name: 'artwork', transformIndexHtml: { order: 'pre', handler: html => html.replace('<!--logo-->', () => logo()).replace('<!--coin-->', () => coin()) } }
// One file, but in the right order: the loading screen first, then the fonts and the program. Otherwise the page is blank until all of it has arrived.
const paintFirst: Plugin = { name: 'paint-first', enforce: 'post', generateBundle: { order: 'post', handler(_, bundle) {
  const page = bundle['index.html'] as Rollup.OutputAsset; let html = String(page.source), fonts = ''
  const a = html.indexOf('<script type="module"'), b = html.indexOf('</script>', a) + 9; if (a < 0 || b < 9) throw Error('paint-first: no program found in the page')
  const program = html.slice(a, b); html = html.slice(0, a) + html.slice(b)
  html = html.replace(/@font-face\s*\{[^}]*\}/g, f => (fonts += f, '')); const end = html.lastIndexOf('</body>')
  page.source = html.slice(0, end) + `<style>${fonts}</style>\n${program}\n` + html.slice(end)
} } }
export default defineConfig({ plugins: [artwork, viteSingleFile(), paintFirst], server: { port: 5188, strictPort: true }, build: { chunkSizeWarningLimit: 4000 } })
