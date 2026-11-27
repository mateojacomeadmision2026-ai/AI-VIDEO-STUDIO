import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
const APP_VERSION = process.env.VITE_APP_VERSION || pkg.version;

// Base relativa: la app funciona en cualquier subruta y su scope PWA es su propia carpeta.
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
  },
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt',
      injectRegister: false,
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,glb,webmanifest,woff2}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // El nombre de versión se inyecta en el SW para versionar la caché propia.
        buildPlugins: {
          vite: [
            {
              name: 'neurolab-sw-version',
              config: () => ({ define: { __APP_VERSION__: JSON.stringify(APP_VERSION) } }),
            },
          ],
        },
      },
      manifest: {
        id: './',
        name: 'NeuroLab — Sistema nervioso',
        short_name: 'NeuroLab',
        description:
          'Neuroanatomía y neurofisiología interactiva, offline, desde nivel básico a universitario. Contenido educativo; no es una herramienta clínica.',
        lang: 'es',
        dir: 'ltr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0b0d12',
        theme_color: '#5b4bdb',
        categories: ['education', 'medical'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/unit/setup.ts'],
  },
} as import('vite').UserConfig & { test: unknown });
