import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/Evidence-log-tracker/',
  test: { environment: 'node', include: ['src/**/*.test.js'] },
});
