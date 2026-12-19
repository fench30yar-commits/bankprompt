import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Hosts allowed to reach the dev server (preview proxies are injected via PREVIEW_HOSTS).
const allowedHosts = ['localhost', '127.0.0.1', '.freebuff.site', '.agent37.app'];
if (process.env.PREVIEW_HOSTS) {
  allowedHosts.push(...process.env.PREVIEW_HOSTS.split(',').filter(Boolean));
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts,
  },
});
