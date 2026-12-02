// `npm run preview` -> preview/index.html (react bundle ichida). Brauzerda: preview/index.html?w=360&h=640&lang=uz
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('preview', { recursive: true });
await build({
  entryPoints: ['scripts/preview/entry.jsx'],
  outfile: 'preview/app.js',
  bundle: true,
  format: 'iife',
  jsx: 'automatic',
  loader: { '.jsx': 'jsx', '.webp': 'dataurl', '.png': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' },
  charset: 'utf8',
  logLevel: 'warning',
});
writeFileSync(
  'preview/index.html',
  '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>chess preview</title><style>html,body,#app{margin:0;padding:0;height:100%;background:#000}</style></head>' +
    '<body><div id="app"></div><script src="app.js"></script></body></html>',
);
console.log('preview/index.html tayyor');
