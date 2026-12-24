# dotrino-home — dotrino.com

> **Parte del ecosistema [Dotrino](https://dotrino.com).** Dotrino es un ecosistema de aplicaciones centradas en la privacidad de los datos: tu información es tuya, y las decisiones sobre ella también — qué compartes, con quién, cuándo y por qué. Sin anuncios, sin cookies, sin rastreo de datos, sin vender tu identidad a nadie.

El hub del ecosistema: el **catálogo de apps** que se sirve en <https://dotrino.com/>
(y `/en/` en inglés), como un pueblo en 3D donde cada app es un local, o como lista. PWA en
Vue 3 + three.js + Vite + TypeScript; la construye y publica la forja.

El home no documenta (CONVENCIONES §9.2): qué es Dotrino, Enterprise y el uso de cada
pieza viven en el wiki, <https://wiki.dotrino.com/>. Las rutas viejas `/que-es` y
`/enterprise` redirigen allí.

## Qué hay dentro

- **Catálogo** — `src/data/apps.ts` (`apps: AppEntry[]`) es la **fuente única** de las
  apps del ecosistema: nombre, URL, logo (`src/assets/apps/<app>.svg`, inlineado), repo,
  categoría (`cat`), descripción es/en y, si las tiene, sus tiendas (`stores`: App Store,
  Google Play e Identidad Dotrino en Android). `wip: true` la pone en obra; `wip: 'design'`, además,
  no ofrece usarla. Alta de una app: CONVENCIONES §11.4.
- **Arranque** — el script de `index.html` (`window.__boot`) decide si se ve el pueblo o la lista;
  `src/main.ts` carga solo lo que toca.
- **Pueblo** — `src/town/`: el local de cada app está en `places.js`; las guías y el buscador, en
  `data.js`.
- **Copy** — `src/i18n.ts` (es/en). Enlaces al wiki en `src/wiki.ts`.
- **Componentes** — `AppsCatalog.vue` (tabs, búsqueda, recientes), `InfoModal.vue`
  (ficha de una app), `ContactModal.vue` y la solicitud de apps firmada con el perfil
  (`src/lib/signedRequest.ts`), cuya respuesta llega por el messenger (`ReplyNotice.vue`).
- **Pilares** — `@dotrino/topbar` (barra con perfil y tema), `@dotrino/theme`,
  `@dotrino/identity`, `@dotrino/store` (recientes), `@dotrino/proxy-client`,
  `@dotrino/notifications`, `@dotrino/install`, `@dotrino/nav`, `@dotrino/support`.

## Build

```bash
npm install
npm run dev        # desarrollo
npm run build      # a dist/
```

`npm run build` encadena:

1. `scripts/gen-icons.mjs` — iconos PWA desde `images/`.
2. `vue-tsc -b && vite build` — con el plugin `commit-meta`, que escribe
   `<meta name="commit">` con el hash del build.
3. `scripts/prerender.mjs` — escribe el catálogo, las guías y el pie en `#static` (el HTML llega
   con contenido) y genera `/en/` con su título, descripción y `hreflang`.
4. `scripts/gen-routes.mjs` — las páginas de redirección al wiki.

## Deploy

Un push a `main` en la forja construye y publica `dist/` en `dotrino.com`. `dist/` está en
`.gitignore`. Antes de publicar, `npm run preview:town` deja una copia para mirarla y
`node test.mjs` la recorre. Para ver qué versión sirve el dominio:

```bash
curl -s https://dotrino.com/ | grep 'name="commit"'
```

## Licencia

MIT
