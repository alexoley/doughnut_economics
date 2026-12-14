/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ROUTER?: 'browser' | 'hash' | 'memory';
  readonly VITE_HASH_ROUTER?: string;
  /** Absolute site origin, injected by vite.config.ts; empty in embedded builds. */
  readonly VITE_SITE_URL?: string;
}
