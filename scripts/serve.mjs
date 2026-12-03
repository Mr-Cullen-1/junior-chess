// `npm start`: o'yinni lokal brauzerda ochish uchun dev-server. Kod o'zgarsa avtomatik qayta yig'iladi va sahifa yangilanadi.
// http://localhost:5173/?lang=uz   (?w=360&h=640 — telefon o'lchamidagi ramka; ?lang=ru|en)
// Bu LMS emas, mock host (scripts/preview/entry.jsx): natija saqlash simulyatsiya qilinadi.
import { context } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { writeShell } from './preview/shell.mjs';

const PORT = Number(process.env.PORT) || 5173;
mkdirSync('preview-dev', { recursive: true });
writeShell('preview-dev');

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
