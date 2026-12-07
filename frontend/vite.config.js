import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' để build tĩnh chạy được ở mọi đường dẫn (kể cả mở file trực
// tiếp hoặc host dưới sub-path), không chỉ ở root domain.
export default defineConfig({
  plugins: [react()],
  base: './',
});
