// src/ -> dist/chess.jsx (bitta fayl). LMS kontrakti: GameLab-AUTHOR-GUIDE.md
// Worker yo'q (runtime'da Web Worker ruxsat etilmagan). Faqat `react` import qoladi.
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';

const watch = process.argv.includes('--watch');
const OUT = 'dist/chess.jsx';
const MARKER = '// @junior-gamecenter v1';

// esbuild bundle manifestni `var ...` + oxirida `export { ... }` qilib beradi.
// LMS esa literal `export const gameCenterManifest = {...}` va default export kutadi.
function fixExports(code) {
  let out = code
    .replace(/^var gameCenterManifest = /m, 'export const gameCenterManifest = ')
    .replace(/\nexport \{[^}]*\};?\s*$/, '\n');
  const m = code.match(/\bexport \{([^}]*)\}/);
  const def = m && m[1].match(/(\w+) as default/);
  if (!def) throw new Error('default export topilmadi');
  return out.trimEnd() + `\nexport default ${def[1]};\n`;
}

const postProcess = {
  name: 'gamelab-postprocess',
  setup(b) {
    b.onEnd((res) => {
      if (res.errors.length) return;
      const code = readFileSync(OUT, 'utf8');
      writeFileSync(OUT, `${MARKER}\n${fixExports(code)}`);
    });
  },
};

const options = {
  entryPoints: ['src/ui/Game.jsx'],
  outfile: OUT,
  bundle: true,
  format: 'esm',
  jsx: 'preserve',
  loader: { '.jsx': 'jsx', '.webp': 'dataurl', '.png': 'dataurl' },
  external: ['react'],
  charset: 'utf8',
  legalComments: 'none',
  // LMS JSX ni classic (React.createElement) yoki automatic runtime bilan kompilyatsiya qilishi mumkin: React nomi doim scope da bo'lsin
  banner: { js: "import React from 'react';" },
  plugins: [postProcess],
  logLevel: 'info',
};

mkdirSync('dist', { recursive: true });
if (watch) {
  const ctx = await context(options);
  await ctx.watch();
  console.log('watching...');
} else {
  await build(options);
  const kb = (statSync(OUT).size / 1024).toFixed(1);
  console.log(`${OUT} = ${kb} KB (chegara: 10 MiB)`);
}
