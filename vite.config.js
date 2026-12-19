import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Local dev helper: serves the Vercel-style serverless functions in /api
 * through the Vite dev server, so `npm run dev` is all you need.
 * (In production, Vercel runs these files itself.)
 */
function localApi(env) {
  return {
    name: 'local-api',
    configureServer(server) {
      Object.assign(process.env, env);
      console.info('[local-api] ready', {
        groqKeyConfigured: Boolean(process.env.GROQ_API_KEY),
        groqModel: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      });
      const routes = { '/api/ai': '/api/ai.js', '/api/health': '/api/health.js' };
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url || '').split('?')[0];
        const file = routes[path];
        if (!file) return next();
        console.info('[local-api] request received', { method: req.method, path });
        try {
          const chunks = [];
          for await (const c of req) chunks.push(c);
          const raw = Buffer.concat(chunks).toString();
          try {
            req.body = raw ? JSON.parse(raw) : {};
          } catch {
            console.warn('[local-api] request body was not valid JSON', { path });
            req.body = {};
          }
          res.status = (code) => { res.statusCode = code; return res; };
          res.json = (obj) => {
            res.setHeader('Content-Type', 'application/json');
            console.info('[local-api] response sent', { path, status: res.statusCode });
            res.end(JSON.stringify(obj));
          };
          const mod = await server.ssrLoadModule(file);
          await mod.default(req, res);
        } catch (err) {
          console.error('[local-api] request failed', { path, errorName: err.name });
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Local API error' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), localApi(env)],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion'],
            charts: ['recharts'],
            supabase: ['@supabase/supabase-js'],
          },
        },
      },
    },
  };
});
