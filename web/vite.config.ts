import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      injectRegister: 'script-defer',
      manifest: {
        name: 'Calculus',
        short_name: 'Calculus',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#285f51',
        background_color: '#edd2aa',
        icons: [
          { src: 'calculus-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'calculus-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,woff2,svg,png,webmanifest}'],
      },
    }),
  ],
  base: process.env.GITHUB_ACTIONS ? '/Calculus/' : '/',
});