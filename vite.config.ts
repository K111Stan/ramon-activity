/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      mqtt: fileURLToPath(new URL('./node_modules/mqtt/dist/mqtt.esm.js', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
