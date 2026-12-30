import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export default defineConfig({
  base: './',
  define: {'__KODAMA_BUILD__': JSON.stringify(process.env.GITHUB_SHA?.slice(0,8) ?? 'local')},
  build:{rollupOptions:{output:{manualChunks(id){
    if(id.includes('/node_modules/react/')||id.includes('/node_modules/react-dom/')||id.includes('/node_modules/scheduler/'))return 'react-vendor';
    if(id.includes('/node_modules/dexie/')||id.includes('/node_modules/zod/'))return 'data-vendor';
  }}}},

  plugins: [react(), {
    name: 'offline-static-assets',
    apply: 'build',
    transformIndexHtml(html) { return html.replace('<head>', '<head>'+ '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; font-src \'self\'; connect-src \'self\'; worker-src \'self\'; object-src \'none\'; base-uri \'self\'; form-action \'self\'">'); },
    closeBundle() {
      const root = 'dist';
      function walk(dir: string): string[] {
        return readdirSync(dir, { withFileTypes: true }).flatMap(item =>
          item.isDirectory() ? walk(join(dir, item.name)) : [join(dir, item.name)]);
      }
      const files = walk(root).filter(p => !p.endsWith('/sw.js')).sort();
      const version = createHash('sha256');
      files.forEach(p => version.update(readFileSync(p)));
      const cache = 'safemind-v2-' + version.digest('hex').slice(0, 16);
      const indexHash = createHash('sha256').update(readFileSync(join(root, 'index.html'))).digest('hex');
      const urls = files.map(p => './' + p.slice(root.length + 1));
      writeFileSync(join(root, 'sw.js'), `
const PREFIX = 'safemind-v2:' + self.registration.scope + ':';
const CACHE = PREFIX + ${JSON.stringify(cache)};
const ASSETS = ${JSON.stringify(urls)};
const INDEX_HASH = ${JSON.stringify(indexHash)};
self.addEventListener('install', event => event.waitUntil((async () => {
  // Bypass the browser HTTP cache; do not activate a partially propagated Pages release.
  const cache = await caches.open(CACHE);
  try {
    await cache.addAll(ASSETS.map(url => new Request(new URL(url, self.registration.scope), {cache:'reload'})));
    const index = await cache.match('./index.html');
    if (!index) throw Error('Missing app shell');
    const digest = await crypto.subtle.digest('SHA-256', await index.arrayBuffer());
    const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
    if (actual !== INDEX_HASH) throw Error('App shell does not match this release');
  } catch (error) {
    await caches.delete(CACHE);
    throw error;
  }
})()));
// An explicit update is safe only when this is the sole app window.
self.addEventListener('message', event => {
  if (event.data?.type !== 'KODAMA_ACTIVATE') return;
  event.waitUntil((async () => {
    const windows = (await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c => c.url.startsWith(self.registration.scope));
    if (windows.length > 1) { event.ports[0]?.postMessage('close-other-windows'); return; }
    event.ports[0]?.postMessage('activating');
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    if (event.request.mode === 'navigate') return (await cache.match('./index.html')) || fetch(event.request);
    return (await cache.match(event.request, {ignoreVary: true})) || fetch(event.request);
  }));
});`);
    }
  }]
});
