// `npm start`: o'yinni lokal brauzerda ochish uchun dev-server. Kod o'zgarsa avtomatik qayta yig'iladi va sahifa yangilanadi.
// http://localhost:5173/?lang=uz   (?w=360&h=640 — telefon o'lchamidagi ramka; ?lang=ru|en)
// Bu LMS emas, mock host (scripts/preview/entry.jsx): natija saqlash simulyatsiya qilinadi.
import { context } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';

const PORT = Number(process.env.PORT) || 5173;
mkdirSync('preview-dev', { recursive: true });
writeFileSync(
  'preview-dev/index.html',
  '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>chess preview</title><style>html,body,#app{margin:0;padding:0;height:100%;background:#000}</style></head>' +
    '<body><div id="app"></div><script src="app.js"></script></body></html>',
);

const ctx = await context({
  entryPoints: ['scripts/preview/entry.jsx'],
  outfile: 'preview-dev/app.js',
  bundle: true,
  format: 'iife',
  jsx: 'automatic',
  loader: { '.jsx': 'jsx', '.webp': 'dataurl', '.png': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"development"' },
  charset: 'utf8',
  banner: { js: "new EventSource('/esbuild').addEventListener('change', () => location.reload());" },
  logLevel: 'info',
});
await ctx.watch();
try {
  await ctx.serve({ servedir: 'preview-dev', port: PORT, host: '127.0.0.1' });
} catch (e) {
  console.error(`\nPort ${PORT} band yoki ochilmadi (${e.message}). Boshqa port: PORT=5200 npm start`);
  process.exit(1);
}
console.log(`\nO'yin tayyor: http://localhost:${PORT}/?lang=uz\nTo'xtatish: Ctrl+C`);
