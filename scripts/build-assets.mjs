// Asset pipeline (faqat dizayner/dasturchi mashinasida: `npm run assets`).
// chess_game_assets_pack/ -> src/ui/assets/ (kichraytirilgan WebP + ikonlar moduli).
// Natija repoga qo'shiladi, shuning uchun `npm run build` pack ga ham, sharp ga ham muhtoj emas.
// Manba va qarorlar: docs/DESIGN.md §2, §4, §9, §13.
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PACK = join(ROOT, 'chess_game_assets_pack');
const OUT = join(ROOT, 'src/ui/assets');
mkdirSync(join(OUT, 'pieces'), { recursive: true });
mkdirSync(join(OUT, 'textures'), { recursive: true });

// ---------- 1. Donalar ----------
// Hamma donaga umumiy kesish qutisi (baza chizig'i va masshtab saqlanadi), balandligi 176 px.
const NAMES = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const pieceFile = (color, t) => join(PACK, '04_2d_pieces', `2d_${color === 'w' ? 'white' : 'black'}_${NAMES[t]}.png`);
const keys = [];
for (const c of ['w', 'b']) for (const t of Object.keys(NAMES)) keys.push(c + t);

let box = { l: 1e9, t: 1e9, r: -1, b: -1 };
for (const key of keys) {
  const { info } = await sharp(pieceFile(key[0], key[1])).trim({ threshold: 8 }).toBuffer({ resolveWithObject: true });
  const l = -info.trimOffsetLeft, t = -info.trimOffsetTop;
  box = { l: Math.min(box.l, l), t: Math.min(box.t, t), r: Math.max(box.r, l + info.width), b: Math.max(box.b, t + info.height) };
}
const crop = { left: box.l, top: box.t, width: box.r - box.l, height: box.b - box.t };
let pieceBytes = 0;
for (const key of keys) {
  const buf = await sharp(pieceFile(key[0], key[1]))
    .extract(crop)
    .resize({ height: 176 })
    .webp({ quality: 86, alphaQuality: 90, effort: 6 })
    .toBuffer();
  pieceBytes += buf.length;
  writeFileSync(join(OUT, 'pieces', `${key}.webp`), buf);
}
writeFileSync(
  join(OUT, 'pieces.js'),
  '// AVTOMATIK: scripts/build-assets.mjs. Qo\'lda o\'zgartirma.\n' +
    keys.map((k) => `import ${k} from './pieces/${k}.webp';`).join('\n') +
    `\nexport const PIECE_IMG = { ${keys.join(', ')} };\n` +
    `export const PIECE_ASPECT = ${(crop.width / crop.height).toFixed(4)}; // en / bo'y\n`,
);

// ---------- 1b. 3D donalar (satin fildon / abanos; "3D / 2D" ko'rinish tanlovi) ----------
// Manba: 05_3d_elements/ (512x512, shaffof). 2D dagi kabi umumiy kesish qutisi, balandligi 224 px.
const piece3d = (color, t) => join(PACK, '05_3d_elements', `3d_${color === 'w' ? 'white' : 'black'}_${NAMES[t]}.png`);
let box3 = { l: 1e9, t: 1e9, r: -1, b: -1 };
for (const key of keys) {
  const { info } = await sharp(piece3d(key[0], key[1])).trim({ threshold: 8 }).toBuffer({ resolveWithObject: true });
  const l = -info.trimOffsetLeft, t = -info.trimOffsetTop;
  box3 = { l: Math.min(box3.l, l), t: Math.min(box3.t, t), r: Math.max(box3.r, l + info.width), b: Math.max(box3.b, t + info.height) };
}
const crop3 = { left: box3.l, top: box3.t, width: box3.r - box3.l, height: box3.b - box3.t };
mkdirSync(join(OUT, 'pieces3d'), { recursive: true });
let piece3dBytes = 0;
for (const key of keys) {
  const buf = await sharp(piece3d(key[0], key[1])).extract(crop3).resize({ height: 224 }).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toBuffer();
  piece3dBytes += buf.length;
  writeFileSync(join(OUT, 'pieces3d', `${key}.webp`), buf);
}
writeFileSync(
  join(OUT, 'pieces3d.js'),
  "// AVTOMATIK: scripts/build-assets.mjs. Qo'lda o'zgartirma.\n" +
    keys.map((k) => `import ${k} from './pieces3d/${k}.webp';`).join('\n') +
    `\nexport const PIECE_IMG_3D = { ${keys.join(', ')} };\n` +
    `export const PIECE_ASPECT_3D = ${(crop3.width / crop3.height).toFixed(4)};\n`,
);

// ---------- 2. Taxta teksturalari (tile swatch dan) ----------
const SW = join(PACK, '03_2d_boards', 'board_2d_tile_swatches_all.png');
const tiles = { 'wood-light': 72, 'wood-dark': 232, 'marble-light': 452, 'marble-dark': 612 };
let texBytes = 0;
for (const [name, x] of Object.entries(tiles)) {
  const buf = await sharp(SW).extract({ left: x + 8, top: 183, width: 124, height: 124 }).resize(96, 96).webp({ quality: 80, effort: 6 }).toBuffer();
  texBytes += buf.length;
  writeFileSync(join(OUT, 'textures', `${name}.webp`), buf);
}
writeFileSync(
  join(OUT, 'textures.js'),
  "// AVTOMATIK: scripts/build-assets.mjs.\n" +
    Object.keys(tiles).map((n) => `import ${n.replace('-', '_')} from './textures/${n}.webp';`).join('\n') +
    `\nexport const TEXTURES = { ${Object.keys(tiles).map((n) => `'${n}': ${n.replace('-', '_')}`).join(', ')} };\n`,
);

// ---------- 2b. Mascot (7 poza) va logo ----------
// Mascot manbasi ~0.9 MB/poza -> 224 px eniga WebP (DESIGN.md §9.1). Hamma poza bir xil o'lchamda (tovon chizig'i saqlanadi).
mkdirSync(join(OUT, 'mascot'), { recursive: true });
const POSES = ['wave', 'idle', 'think', 'point', 'explain', 'success', 'retry'];
let mascotBytes = 0;
for (const p of POSES) {
  const buf = await sharp(join(PACK, 'mascot', `mascot-${p}.png`)).resize({ width: 224 }).webp({ quality: 80, alphaQuality: 85, effort: 6 }).toBuffer();
  mascotBytes += buf.length;
  writeFileSync(join(OUT, 'mascot', `${p}.webp`), buf);
}
writeFileSync(
  join(OUT, 'mascot.js'),
  "// AVTOMATIK: scripts/build-assets.mjs.\n" +
    POSES.map((p) => `import ${p} from './mascot/${p}.webp';`).join('\n') +
    `\nexport const MASCOT = { ${POSES.join(', ')} };\n`,
);
// Logo: asl PNG (oq fonli) — o'zgartirilmaydi; UI da faqat oq "badge" ichida ishlatiladi (DESIGN.md §9.3)
copyFileSync(join(PACK, 'brand', 'junior-logo-original.png'), join(OUT, 'logo.png'));

// ---------- 2c. 3D bezak (kubok, tanga, kristall, sovg'a) ----------
// Manba: GameLab_Final_Design_Package/04_Assets/3D (lokal; repoga kirmaydi). 128 px WebP, shaffof fon.
const ART_SRC = join(ROOT, 'GameLab_Final_Design_Package', '04_Assets', '3D');
const ART = { trophy: 'trophy', coin: 'coin_star', gem: 'purple_gem', gift: 'gift_box' };
mkdirSync(join(OUT, 'art'), { recursive: true });
let artBytes = 0;
for (const [name, file] of Object.entries(ART)) {
  const buf = await sharp(join(ART_SRC, `${file}.png`)).trim({ threshold: 6 }).resize({ width: 144, height: 144, fit: 'inside' })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 }).toBuffer();
  artBytes += buf.length;
  writeFileSync(join(OUT, 'art', `${name}.webp`), buf);
}
writeFileSync(
  join(OUT, 'art.js'),
  "// AVTOMATIK: scripts/build-assets.mjs.\n" +
    Object.keys(ART).map((n) => `import ${n} from './art/${n}.webp';`).join('\n') +
    `\nexport const ART = { ${Object.keys(ART).join(', ')} };\n`,
);

// ---------- 3. Ikonlar ----------
// Paketdagi SVG lar qorong'i fon uchun och rangli (#f8faff / white) — currentColor ga o'tkaziladi.
// Rangli qismlar (sariq bulb, kubok, yulduz, ...) saqlanadi.
const PACK_ICONS = ['undo', 'bulb', 'sound-on', 'sound-off', 'restart', 'play', 'pause', 'check', 'close', 'back', 'info',
  'attention', 'arrow-right', 'redo', 'infinity', 'star', 'trophy', 'layers'];
const icons = {};
for (const name of PACK_ICONS) {
  const svg = readFileSync(join(PACK, 'icons', `${name}.svg`), 'utf8');
  const inner = svg.replace(/<svg[^>]*>/, '').replace('</svg>', '').replace('<defs></defs>', '');
  icons[name] = inner.replace(/#f8faff/gi, 'currentColor').replace(/(fill|stroke)="white"/g, '$1="currentColor"');
}
// Paketda yo'q ikonlar — o'sha uslubda (64x64, kontur 5, yumaloq uchlar) o'zimiz chizdik.
const G = (d) => `<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
Object.assign(icons, {
  menu: G('<path d="M12 20h40M12 32h40M12 44h40"/>'),
  flip: G('<path d="M20 52V14m0 0-9 9m9-9 9 9M44 12v38m0 0-9-9m9 9 9-9"/>'),
  draw: G('<path d="M14 24h36M14 40h36"/>'),
  resign: G('<path d="M16 58V8m0 5h32l-8 12 8 12H16"/>'),
  gear: G('<circle cx="32" cy="32" r="10"/><path d="M32 6v9m0 34v9M6 32h9m34 0h9M14 14l6 6m24 24 6 6M50 14l-6 6M20 44l-6 6"/>'),
  sun: G('<circle cx="32" cy="32" r="11"/><path d="M32 6v7m0 38v7M6 32h7m38 0h7M13.6 13.6l5 5m25.8 25.8 5 5M50.4 13.6l-5 5M18.6 45.4l-5 5"/>'),
  moon: G('<path d="M46 40A20 20 0 0 1 24 18a20 20 0 1 0 22 22z"/>'),
  crown: G('<path d="M10 46 8 20l14 12 10-18 10 18 14-12-2 26z"/><path d="M12 54h40"/>'),
  clock: G('<circle cx="32" cy="32" r="23"/><path d="M32 17v16l10 7"/>'),
});
writeFileSync(
  join(OUT, 'icons.js'),
  "// AVTOMATIK: scripts/build-assets.mjs. 64x64 viewBox; rang currentColor.\nexport const ICONS = " + JSON.stringify(icons, null, 2) + ';\n',
);

console.log(`dona: ${keys.length} ta, ${(pieceBytes / 1024).toFixed(0)} KB (kesish ${crop.width}x${crop.height}) | 3D dona: ${(piece3dBytes / 1024).toFixed(0)} KB | tekstura: ${(texBytes / 1024).toFixed(0)} KB | mascot: ${(mascotBytes / 1024).toFixed(0)} KB | bezak: ${(artBytes / 1024).toFixed(0)} KB | ikon: ${Object.keys(icons).length} ta`);
