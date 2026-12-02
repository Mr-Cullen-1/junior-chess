// `npm run preview` -> preview/index.html (react bundle ichida). Brauzerda: preview/index.html?w=360&h=640&lang=uz
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';

// Chiqish papkasi: standart `preview` (Vercel shuni joylaydi); `node scripts/preview.mjs preview-test` — testlar uchun alohida papka
const OUT = process.argv[2] || 'preview';
mkdirSync(OUT, { recursive: true });
await build({
  entryPoints: ['scripts/preview/entry.jsx'],
  outfile: `${OUT}/app.js`,
  bundle: true,
  format: 'iife',
  jsx: 'automatic',
  loader: { '.jsx': 'jsx', '.webp': 'dataurl', '.png': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' },
  charset: 'utf8',
  logLevel: 'warning',
});
writeFileSync(
  `${OUT}/index.html`,
  '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>chess preview</title><style>html,body,#app{margin:0;padding:0;height:100%;background:#000}</style></head>' +
    '<body><div id="app"></div><script src="app.js"></script></body></html>',
);
console.log(`${OUT}/index.html tayyor`);
