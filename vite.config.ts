import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const SPA_ROUTES = ['private-chef', 'catering', 'gallery', 'inquire'];

function normalizeBasePath(raw?: string): string {
  if (!raw || raw === '/') return '/';
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Publishes content/*.json to dist/content/*.json (consumed by the live Menu Host bot),
 * creates static route entrypoints (HTTP 200 on GitHub Pages for SEO & direct links),
 * and copies dist/index.html -> dist/404.html as a fallback.
 */
function publishContentAndSpaRoutes(basePath: string): Plugin {
  const contentDir = path.resolve(__dirname, 'content');
  const devPrefix = `${basePath}content`;

  return {
    name: 'publish-content-and-spa-routes',
    configureServer(server) {
      server.middlewares.use(devPrefix, (req, res, next) => {
        const rawUrl = req.url || '';
        const query = rawUrl.split('?')[1] || '';
        if (/(^|&)import(=|&|$)/.test(query) || req.headers['sec-fetch-dest'] === 'script') {
          return next();
        }
        const cleanName = rawUrl.replace(/^\/+/, '').split('?')[0];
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
      if (!fs.existsSync(indexHtml)) return;

      fs.copyFileSync(indexHtml, path.join(distDir, '404.html'));
      for (const route of SPA_ROUTES) {
        const routeDir = path.join(distDir, route);
        fs.mkdirSync(routeDir, { recursive: true });
        fs.copyFileSync(indexHtml, path.join(routeDir, 'index.html'));
      }
    },
  };
}

const basePath = normalizeBasePath(process.env.VITE_BASE_PATH);

export default defineConfig({
  base: basePath,
  plugins: [react(), tailwindcss(), publishContentAndSpaRoutes(basePath)],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
