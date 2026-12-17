import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { UPLOAD_DIR } from './server/helpers.js';
import { createAdminRouter } from './server/routes/admin.js';
import { createAuthRouter } from './server/routes/auth.js';
import { createCustomerRouter } from './server/routes/customer.js';
import { createPublicRouter } from './server/routes/public.js';
import { initStore } from './server/store.js';

const PORT = Number(process.env.PORT || 3000);

const VITE_CLIENT_SHIM = `
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    accept() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`;

let storeInitPromise = null;

function ensureStoreOnce() {
  if (!storeInitPromise) {
    storeInitPromise = initStore().catch((err) => {
      storeInitPromise = null;
      throw err;
    });
  }
  return storeInitPromise;
}

export async function createApp({ attachFrontend = false } = {}) {
  const storageMode = await ensureStoreOnce();
  if (!process.env.VERCEL) {
    console.log(`RentEase storage initialized (${storageMode})`);
  }

  try {
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn('Upload directory setup skipped:', err.message);
  }

  const app = express();
  app.disable('x-powered-by');
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

  app.use((req, res, next) => {
    if (req.path === '/api/admin/upload-image') {
      next();
      return;
    }
    express.json({ limit: '256kb' })(req, res, next);
  });

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/api', createPublicRouter());
  app.use('/api/auth', createAuthRouter());
  app.use('/api', createCustomerRouter());
  app.use('/api/admin', createAdminRouter());

  app.use((err, _req, res, _next) => {
    console.error('API Error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  if (attachFrontend) {
    if (process.env.NODE_ENV === 'production') {
      const distPath = path.resolve(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: 'spa',
      });
      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(VITE_CLIENT_SHIM);
      });
      app.use(vite.middlewares);
    }
  }

  return app;
}

const isDirectRun =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun && !process.env.VERCEL) {
  createApp({ attachFrontend: true })
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`RentEase server running on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start RentEase server:', err);
      process.exit(1);
    });
}
