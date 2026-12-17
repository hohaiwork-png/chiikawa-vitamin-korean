import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['hero-seoul-cafe.jpg', 'favicon.svg', 'icons/chiikawa-icon.svg'],
      manifest: {
        name: 'Chiikawa Korean — Vitamin Korean 1+2',
        short_name: 'Chiikawa KR',
        description: 'Tự học tiếng Hàn Sơ cấp 1+2 Output-First cùng Chiikawa, Hachiware & Usagi',
        theme_color: '#FFFBF7',
        background_color: '#FFFBF7',
        display: 'standalone',
        lang: 'vi',
        start_url: '/',
        icons: [
          {
            src: '/icons/chiikawa-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,jpg,png,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /\/audio\/.*\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'korean-audio-cache',
              expiration: {
                maxEntries: 1200,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'lucide-react', 'canvas-confetti'],
          'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          'curriculum-data': [
            './src/data/book1.ts',
            './src/data/book2.ts',
            './src/data/roleplay30.ts',
            './src/data/topik40.ts',
          ],
          'topics-data': [
            './src/data/topics/topicsBook1.ts',
            './src/data/topics/topicsBook2.ts',
            './src/data/topics/grammarComparisons.ts',
            './src/data/topics/grammarDrills.ts',
          ],
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
