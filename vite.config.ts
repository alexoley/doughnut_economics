/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolveSiteUrl } from './scripts/site-url.mjs';

/**
 * VITE_ROUTER picks the build:
 *  - "browser" (default): clean URLs, every page prerendered to its own HTML (npm run build);
 *  - "hash" / "memory": single-file style builds for static file hosts and embedded previews.
 * Prerendered pages live in nested folders (/uk/proof/), so they need an absolute base;
 * the other two keep a relative base so they work from any sub-path.
 */
const routerMode = process.env.VITE_ROUTER ?? (process.env.VITE_HASH_ROUTER === 'true' ? 'hash' : 'browser');
const isBrowserBuild = routerMode === 'browser';

export default defineConfig(({ isSsrBuild }) => ({
  base: isBrowserBuild ? '/' : './',
  plugins: [react(), tailwindcss()],
  define: {
    'import.meta.env.VITE_SITE_URL': JSON.stringify(isBrowserBuild ? resolveSiteUrl() : ''),
  },
  build: {
    target: 'es2022',
    // The prerender step reads it to preload each page's own chunks.
    manifest: isBrowserBuild,
    sourcemap: false,
    chunkSizeWarningLimit: 300,
    rollupOptions: {
      onwarn(warning, warn) {
        // The prerender bundle imports every language statically on purpose.
        if (isSsrBuild && warning.code === 'INEFFECTIVE_DYNAMIC_IMPORT') return;
        warn(warning);
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
  },
}));
