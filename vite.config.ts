import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

/** Generates dist/sw.js with a precache list of every built file → site + game work offline. */
function offlineServiceWorker(): Plugin {
  return {
    name: 'offline-sw',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(dist)) return;
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const f of fs.readdirSync(dir)) {
          const p = path.join(dir, f);
          if (fs.statSync(p).isDirectory()) walk(p);
          else {
            const rel = '/' + path.relative(dist, p).split(path.sep).join('/');
            if (rel === '/sw.js' || rel.endsWith('.map')) continue;
            files.push(rel.replace(/index\.html$/, ''));
          }
        }
      };
      walk(dist);
      const version = Date.now().toString(36);
      const tpl = fs.readFileSync(path.resolve(__dirname, 'src/shared/sw-template.js'), 'utf8');
      fs.writeFileSync(
        path.join(dist, 'sw.js'),
        tpl.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(files))
      );
    },
  };
}

/** /game and /roadmap → their index.html in dev & preview (Vercel does the same via vercel.json). */
function mpaRoutes(): Plugin {
  const rewrite = (req: { url?: string }, _res: unknown, next: () => void) => {
    const u = req.url || '';
    const m = u.match(/^\/(game|roadmap|features)\/?(\?.*)?$/);
    if (m) req.url = `/${m[1]}/index.html${m[2] || ''}`;
    next();
  };
  return {
    name: 'mpa-routes',
    configureServer(s) { s.middlewares.use(rewrite); },
    configurePreviewServer(s) { s.middlewares.use(rewrite); },
  };
}

export default defineConfig({
  plugins: [mpaRoutes(), react(), tailwindcss(), offlineServiceWorker()],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  server: { hmr: { overlay: false } },
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        game: path.resolve(__dirname, 'game/index.html'),
        roadmap: path.resolve(__dirname, 'roadmap/index.html'),
        features: path.resolve(__dirname, 'features/index.html'),
      },
    },
  },
});
