import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { apiDevPlugin } from './server/vite-plugin-api';

/**
 * Emit a list of all built static files so the service worker can precache the complete
 * app shell (including lazy route chunks) after the first visit. API requests are never listed.
 */
function pwaPrecachePlugin(): Plugin {
  let outDir = '';
  return {
    name: 'yuelao-precache-manifest',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      if (!outDir) return;
      const files: string[] = [];
      const walk = async (directory: string, prefix = ''): Promise<void> => {
        const entries = await readdir(directory, { withFileTypes: true });
        for (const entry of entries) {
          const relative = `${prefix}${entry.name}`;
          if (entry.isDirectory()) {
            await walk(path.join(directory, entry.name), `${relative}/`);
          } else if (
            relative !== 'sw.js' &&
            relative !== 'sw-precache.json' &&
            !relative.endsWith('.map')
          ) {
            files.push(`./${relative.split(path.sep).join('/')}`);
          }
        }
      };
      await walk(outDir);
      files.sort();
      await writeFile(path.join(outDir, 'sw-precache.json'), JSON.stringify(files), 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), apiDevPlugin(), pwaPrecachePlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
