import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { loadSources, staticBody } from './scripts/static-body.mjs'

/* La página de inicio entera en un solo archivo, para abrirla sin servidor o dentro de otra página:
   `npm run preview:town` la deja en dist-pueblo-single/pueblo.html. El sitio se arma con vite.config.ts. */
const inlineAll = () => ({
  name: 'inline-all',
  enforce: 'post',
  generateBundle (_, bundle) {
    const html = Object.values(bundle).find((f) => f.fileName.endsWith('.html'))
    for (const f of Object.values(bundle)) {
      if (f.type === 'chunk') {
        // Un script de toda la vida, no un módulo: hay páginas que al insertarlo pierden el type. Y sin
        // marcas de HTML dentro del código, que confunden a quien lo envuelve.
        const code = f.code.replace(/<\/(?=script|body|head|html)/gi, '<\\/').replace(/<!--/g, '<\\!--')
        const page = html.source.replace(/<script type="module"[^>]*src="[^"]*"[^>]*><\/script>\s*/, ''), end = page.lastIndexOf('</body>')
        html.source = `${page.slice(0, end)}<script>${code}</script>\n  ${page.slice(end)}`; delete bundle[f.fileName]
      }
      if (f.fileName.endsWith('.css')) { html.source = html.source.replace(new RegExp(`<link rel="stylesheet"[^>]*href="[^"]*${f.fileName}"[^>]*>`), () => `<style>${f.source}</style>`); delete bundle[f.fileName] }
    }
    html.fileName = 'pueblo.html'
  },
})

/* Este archivo no tiene dirección por idioma: lleva la lista en los dos. Tampoco analítica, que es del sitio. */
const bothLists = () => ({
  name: 'both-lists',
  transformIndexHtml: {
    order: 'pre',
    async handler (html) {
      const sources = await loadSources(process.cwd()), about = html.match(/<meta name="description" content="([^"]*)"/)[1]
      const lists = ['es', 'en'].map((l) => `<div data-l="${l}">${staticBody(sources, l, l === 'es' ? about : '')}</div>`).join('')
      return html.replace('</main>', () => `${lists}</main>`).replace(/\s*<script>window\.goatcounter[\s\S]*?<\/script>\s*<script data-goatcounter[^>]*><\/script>/, '').replace(/\s*<link rel="icon"[^>]*>/, '')
    },
  },
})

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [bothLists(), vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('dotrino-') } } }), inlineAll()],
  build: {
    target: 'es2022', outDir: 'dist-pueblo-single', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 4000,
    rollupOptions: { input: 'index.html', output: { format: 'iife', inlineDynamicImports: true } },
  },
})
