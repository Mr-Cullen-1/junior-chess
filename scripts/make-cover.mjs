// Muqova (cover): 16:9, PNG, <= 5 MiB. CRM orqali alohida yuklanadi (manifestga qo'shilmaydi). `npm run cover`
// GameLab uslubi (Block Pazl kabi): matnsiz, rang-barang 3D illyustratsiya — nom va tavsifni o'yin kartochkasi o'zi ko'rsatadi.
// Manba: chess_game_assets_pack/05_3d_elements (lokal; repoga kirmaydi). Natija: handoff/cover.png
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const PACK = join('chess_game_assets_pack', '05_3d_elements');
const W = 1600;
const H = 900;
mkdirSync('handoff', { recursive: true });

// Fon: Junior binafsha (#6C47FF) gradienti, yuqori o'ngda iliq nur, yumshoq doiralar va yulduzchalar
const spark = (x, y, s, o) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="#FFD84D" d="M0-30C3-10 10-3 30 0 10 3 3 10 0 30-3 10-10 3-30 0-10-3-3-10 0-30Z"/>`;
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A6BFF"/><stop offset="1" stop-color="#4A2BD0"/></linearGradient>
    <radialGradient id="warm" cx="84%" cy="14%" r="46%"><stop offset="0" stop-color="#FF8B71" stop-opacity=".55"/><stop offset="1" stop-color="#FF8B71" stop-opacity="0"/></radialGradient>
    <radialGradient id="lite" cx="30%" cy="42%" r="52%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect width="${W}" height="${H}" fill="url(#warm)"/>
  <rect width="${W}" height="${H}" fill="url(#lite)"/>
  <circle cx="1450" cy="120" r="150" fill="#fff" opacity=".07"/>
  <circle cx="140" cy="150" r="90" fill="#fff" opacity=".08"/>
  <circle cx="1500" cy="560" r="60" fill="#fff" opacity=".07"/>
  ${spark(250, 290, 1.1, 1)}${spark(1330, 250, 0.9, .95)}${spark(1480, 400, 0.6, .9)}${spark(190, 470, 0.55, .85)}${spark(1090, 120, 0.7, .9)}
</svg>`;

// Dona ostidagi yumshoq soya
const shadow = (w) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.round(w * 0.34)}"><defs><radialGradient id="s"><stop offset="0" stop-color="#1B0B5C" stop-opacity=".55"/><stop offset="1" stop-color="#1B0B5C" stop-opacity="0"/></radialGradient></defs><ellipse cx="${w / 2}" cy="${w * 0.17}" rx="${w / 2}" ry="${w * 0.17}" fill="url(#s)"/></svg>`);

const BOARD = { left: 0, top: 23 };
// taxta pastdan kesiladi (kadr tashqarisi)
const board = await sharp(join(PACK, '3d_board_classic_wood_iso.png')).resize({ width: 1900 }).extract({ left: 163, top: 0, width: W, height: H - BOARD.top }).toBuffer();

// [nom, tayanch nuqtasi x, tayanch nuqtasi y (dona poydevori), balandlik]
const PIECES = [
  ['black_queen', 640, 640, 470],
  ['white_king', 900, 700, 540],
  ['black_pawn', 430, 700, 250],
  ['white_knight', 1180, 740, 380],
  ['white_pawn', 760, 820, 270],
];
const layers = [];
for (const [name, cx, by, h] of PIECES.sort((a, b) => a[2] - b[2])) {
  const buf = await sharp(join(PACK, `3d_${name}.png`)).trim().resize({ height: h }).toBuffer();
  const m = await sharp(buf).metadata();
  const sw = Math.round(m.width * 1.25);
  layers.push({ input: shadow(sw), left: Math.round(cx - sw / 2), top: Math.round(by - sw * 0.17) });
  layers.push({ input: buf, left: Math.round(cx - m.width / 2), top: by - m.height });
}

await sharp(Buffer.from(bg))
  .composite([{ input: board, left: BOARD.left, top: BOARD.top }, ...layers])
  .png({ compressionLevel: 9 })
  .toFile('handoff/cover.png');

const meta = await sharp('handoff/cover.png').metadata();
console.log(`handoff/cover.png: ${meta.width}x${meta.height}, ${(statSync('handoff/cover.png').size / 1024).toFixed(0)} KB`);
