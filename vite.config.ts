// Build of the app (Vite), plus the service worker with the list of all built files.
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './', // the app runs under any address, also in a subfolder
  build: { chunkSizeWarningLimit: 800 }, // the tables are part of the script
  plugins: [
    VitePWA({
      strategies: 'injectManifest', // own service worker (sw.js), the build only inserts the file list
      srcDir: '.',
      filename: 'sw.ts',
      injectRegister: false, // it is registered by the app itself
      manifest: false, // public/manifest.webmanifest
      injectManifest: {
        rollupFormat: 'iife',
        globPatterns: ['**/*.{js,css,html,png,ico,svg,webmanifest,woff2}'],
      },
    }),
  ],
});
