import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { isV4, isV6, isReserved } from './shared/format.js';
import { ACCENTS } from './src/lib/theme.js';

const API_DIR = fileURLToPath(new URL('./functions/api/', import.meta.url));

const clientAddress = (req) => {
  const address = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  return (isV4(address) || isV6(address)) && !isReserved(address) ? address : '127.0.0.1';
};

function pagesFunctions() {
  return {
    name: 'ipcx-pages-functions',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
        if (!url.pathname.startsWith('/api/')) return next();

        const file = `${API_DIR}${url.pathname.replace(/^\/api\//, '').replace(/\/$/, '')}.js`;
        if (!existsSync(file)) return next();

        try {
          const mod = await server.ssrLoadModule(file);
          const headers = new Headers();
          Object.entries(req.headers).forEach(([key, value]) => {
            if (value) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
          });
          headers.set('cf-connecting-ip', clientAddress(req));

          const response = await (mod.onRequestGet || mod.onRequest)({
            request: new Request(url, { method: req.method, headers }),
            env: {},
            params: {},
            data: {},
          });

          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (error) {
          res.statusCode = 500;
          res.setHeader('content-type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: error.message }));
        }
      });
    },
  };
}

function accentTokens() {
  return {
    name: 'ipcx-accent-tokens',
    transformIndexHtml(html) {
      const tokens = JSON.stringify(Object.fromEntries(ACCENTS.map(({ id, light, dark }) => [id, [light, dark]])));
      return html.replace('__ACCENT_TOKENS__', tokens);
    },
  };
}

export default defineConfig({
  plugins: [react(), pagesFunctions(), accentTokens()],
});
