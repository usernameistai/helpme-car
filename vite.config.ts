import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  publicDir: "client/public",
  optimizeDeps: {
    exclude: ['@clerk/clerk-sdk-node'],
  },
  build: {
    rollupOptions: {
      external: ['@clerk/clerk-sdk-node'],
    }
  }
});