import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { portfolioSeo } from './scripts/portfolio-seo.mjs';

export default defineConfig({
  base: process.env.VERCEL ? '/' : '/Portfolio/',
  appType: 'mpa',
  plugins: [react(), portfolioSeo()],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.js$/,
    exclude: [],
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
  build: {
    assetsInlineLimit: file => /\.webp$/i.test(file) ? false : undefined,
    rollupOptions: {
      input: { portfolio: 'index.html', casePage: 'src/seo/casePage.js' },
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'framer-motion'],
          i18n: ['i18next', 'react-i18next'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    globals: true,
    css: true,
  },
});
