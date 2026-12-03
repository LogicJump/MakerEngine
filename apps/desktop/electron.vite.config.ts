import react from '@vitejs/plugin-react';
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';

export default defineConfig({
  main: { plugins: [externalizeDepsPlugin()] },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: { rollupOptions: { output: { format: 'cjs', entryFileNames: 'index.cjs' } } },
  },
  renderer: {
    plugins: [
      react(),
      {
        name: 'makerengine-dev-refresh-csp',
        apply: 'serve',
        transformIndexHtml(html) {
          return html.replace("script-src 'self';", "script-src 'self' 'unsafe-inline';");
        },
      },
    ],
    server: { host: '127.0.0.1', port: 5179, strictPort: true },
  },
});
