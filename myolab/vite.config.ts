import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import pkg from './package.json';

/** Genera dist/sw.js con la lista de precarga y una versión = hash del contenido del build. */
function myolabServiceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'myolab-sw',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const files: string[] = [];
      const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else files.push(p); } };
      walk(outDir);
      const list = files.map((f) => relative(outDir, f).split('\\').join('/')).filter((f) => f !== 'sw.js' && !f.endsWith('.map')).sort();
      const h = createHash('sha256');
      for (const f of list) { h.update(f); h.update(readFileSync(join(outDir, f))); }
      const version = `${pkg.version}-${h.digest('hex').slice(0, 10)}`;
      const tpl = readFileSync('src/sw-template.js', 'utf8');
      const precache = ['./', ...list];
      writeFileSync(join(outDir, 'sw.js'), tpl.replace("'__VERSION__'", JSON.stringify(version)).replace('= __PRECACHE__;', `= ${JSON.stringify(precache)};`));
      writeFileSync(join(outDir, 'build-info.json'), JSON.stringify({ version, files: precache.length, bytes: list.reduce((a, f) => a + statSync(join(outDir, f)).size, 0) }, null, 2));
      console.log(`[myolab-sw] versión ${version}, ${precache.length} recursos en precarga`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), myolabServiceWorker()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version), __BUILD_ID__: JSON.stringify(new Date().toISOString()) },
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.ts', 'tests/unit/**/*.test.tsx'],
    setupFiles: ['tests/unit/setup.ts'],
  },
} as never);
