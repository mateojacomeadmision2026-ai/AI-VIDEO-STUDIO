import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

/**
 * Modo «artifact»: compilación para el visor de artefactos de Claude (marco aislado).
 * Rutas relativas, enrutado por hash y sin service worker (el visor no los permite).
 */
export default defineConfig(({ mode }) => {
  const artifact = mode === 'artifact';
  return {
  base: artifact ? './' : '/',
  define: { 'import.meta.env.VITE_ARTIFACT': JSON.stringify(artifact) },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      ...(artifact ? { 'virtual:pwa-register/react': fileURLToPath(new URL('./src/lib/pwaStub.ts', import.meta.url)) } : {}),
    },
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
    outDir: artifact ? 'dist-artifact' : 'dist',
  },
  plugins: [
    react(),
    tailwindcss(),
    !artifact && VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'TimeAtlas — El atlas vivo de la historia',
        short_name: 'TimeAtlas',
        description: 'Explora el pasado. Comprende el presente. Atlas histórico interactivo y gratuito.',
        lang: 'es',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#070b14',
        theme_color: '#070b14',
        categories: ['education', 'books', 'reference'],
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff2,json}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: '/index.html',
      },
      devOptions: { enabled: false },
    }),
  ],
  };
});
