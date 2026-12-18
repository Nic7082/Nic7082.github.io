import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base keeps built assets portable across root domains and preview servers
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Three.js is lazy-loaded in an async chunk when the 3D PCB section becomes visible
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'three-vendor';
          }
        },
      },
    },
  },
});
