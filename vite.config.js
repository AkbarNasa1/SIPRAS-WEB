import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Konfigurasi Vite untuk menjalankan dan mem-build aplikasi React
export default defineConfig({
  plugins: [react()],
});
