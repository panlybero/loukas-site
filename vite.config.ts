import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function normalizeBasePath(raw?: string): string {
  if (!raw || raw === '/') return '/';
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Publishes content/*.json to dist/content/*.json (consumed by the live Menu Host bot)
 * and creates dist/404.html so direct SPA route visits work on GitHub Pages.
 */
function publishContentAndSpaFallback(): Plugin {
  const contentDir = path.resolve(__dirname, 'content');

  return {
    name: 'publish-content-and-spa-fallback',
    configureServer(server) {
      server.middlewares.use('/content', (req, res, next) => {
        const cleanName = (req.url || '').replace(/^\/+/, '').split('?')[0];
        if (!cleanName.endsWith('.json')) return next();
        const filePath = path.join(contentDir, path.basename(cleanName));
        if (!fs.existsSync(filePath)) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        fs.createReadStream(filePath).pipe(res);
      });
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;

      const outContentDir = path.join(distDir, 'content');
      fs.mkdirSync(outContentDir, { recursive: true });
      for (const file of fs.readdirSync(contentDir)) {
        if (file.endsWith('.json')) {
          fs.copyFileSync(path.join(contentDir, file), path.join(outContentDir, file));
        }
      }

      const indexHtml = path.join(distDir, 'index.html');
      const fallbackHtml = path.join(distDir, '404.html');
      if (fs.existsSync(indexHtml)) {
        fs.copyFileSync(indexHtml, fallbackHtml);
      }
    },
  };
}

export default defineConfig({
  base: normalizeBasePath(process.env.VITE_BASE_PATH),
  plugins: [react(), tailwindcss(), publishContentAndSpaFallback()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
