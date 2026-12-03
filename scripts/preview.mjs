// `npm run preview` -> preview/index.html (react bundle ichida). Brauzerda: preview/index.html?w=360&h=640&lang=uz
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { writeShell } from './preview/shell.mjs';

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
writeShell(OUT);
console.log(`${OUT}/index.html tayyor`);
