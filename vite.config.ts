import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@data': path.resolve(__dirname, 'src/data'),
      '@services': path.resolve(__dirname, 'src/services'),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('/node_modules/')) return undefined;
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/react-router-dom/') ||
            normalized.includes('/node_modules/react-router/') ||
            normalized.includes('/node_modules/@remix-run/')
          ) {
            return 'vendor-react';
          }
          if (normalized.includes('/node_modules/framer-motion/')) {
            return 'vendor-motion';
          }
          if (
            normalized.includes('/node_modules/recharts/') ||
            normalized.includes('/node_modules/d3-')
          ) {
            return 'vendor-charts';
          }
          if (
            normalized.includes('/node_modules/jspdf/') ||
            normalized.includes('/node_modules/html2canvas/')
          ) {
            return 'vendor-pdf';
          }
          if (
            normalized.includes('/node_modules/reactflow/') ||
            normalized.includes('/node_modules/@reactflow/')
          ) {
            return 'vendor-flow';
          }
          if (
            normalized.includes('/node_modules/lucide-react/') ||
            normalized.includes('/node_modules/react-icons/')
          ) {
            return 'vendor-icons';
          }
          if (
            normalized.includes('/node_modules/@stomp/stompjs/') ||
            normalized.includes('/node_modules/sockjs-client/')
          ) {
            return 'vendor-ws';
          }
          if (
            normalized.includes('/node_modules/@chakra-ui/') ||
            normalized.includes('/node_modules/@ark-ui/') ||
            normalized.includes('/node_modules/@emotion/') ||
            normalized.includes('/node_modules/@pandacss/')
          ) {
            return 'vendor-chakra';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      // '/api': {
      //   target: 'https://skillverse.vn',
      //   changeOrigin: true,
      //   secure: true,
      //   headers: {
      //     Origin: 'https://skillverse.vn',
      //   },
      // },
    },
  },
});