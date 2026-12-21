import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { fileURLToPath, URL } from 'node:url';

// `npm run build:profiling`: a production build that React DevTools can profile. React's profiling
// bundle records render times, and component names are kept readable.
const profilingAlias = { 'react-dom/client': 'react-dom/profiling' };

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // `npm run analyze`: a treemap of what every chunk contains.
    mode === 'analyze' && visualizer({ filename: 'dist-analyze/treemap.html', gzipSize: true, title: 'EmoCAT bundles' }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      ...(mode === 'profiling' ? profilingAlias : {}),
    },
  },
  esbuild: mode === 'profiling' ? { minifyIdentifiers: false } : {},
  build: {
    rollupOptions: {
      output: {
        // Keep heavy vendor code out of feature chunks.
        manualChunks: {
          react: ['react', 'react-dom', 'react-dom/client', 'react-router', 'react-router-dom'],
          redux: ['@reduxjs/toolkit', 'react-redux'],
          charts: ['recharts'],
        },
      },
    },
  },
  test: {
    globals: true,
    // jsdom with Node's AbortSignal, see src/test/environment.js.
    environment: './src/test/environment.js',
    setupFiles: ['./src/test/setup.js'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
}));
