import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Menggunakan .mjs agar tetap berjalan sebagai ESM di samping backend CommonJS
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
