// Vercel's Node builder compiles each api/*.ts entry independently, but the extensionless
// relative imports from /server were not resolved at runtime. To keep the functions
// self-contained, bundle them into plain ESM files under api/ before deploying.
import { builtinModules } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const external = builtinModules.flatMap((name) => [name, `node:${name}`]);

for (const name of ['analyze', 'health']) {
  const bundle = await rolldown({
    input: path.join(root, 'server', 'entries', `${name}.ts`),
    platform: 'node',
    external,
  });
  await bundle.write({
    file: path.join(root, 'api', `${name}.js`),
    format: 'esm',
    sourcemap: false,
  });
  await bundle.close();
  console.log(`[build-vercel-api] api/${name}.js`);
}
