// Deja dos copias para mirar el inicio antes de publicarlo: dist-pueblo/ (el sitio de dist/, con la página
// también en /pueblo.html) y dist-pueblo-single/pueblo.html (todo en un archivo). Uso: npm run preview:town
import { cpSync, copyFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs'
import { build } from 'vite'

// Se vacía por dentro y no se borra: puede haber un servidor abierto sobre la carpeta.
mkdirSync('dist-pueblo', { recursive: true })
for (const f of readdirSync('dist-pueblo')) rmSync(`dist-pueblo/${f}`, { recursive: true })
cpSync('dist', 'dist-pueblo', { recursive: true })
copyFileSync('dist/index.html', 'dist-pueblo/pueblo.html')
await build({ configFile: 'vite.pueblo.config.js', logLevel: 'warn' })
console.log('✓ dist-pueblo/ and dist-pueblo-single/pueblo.html')
