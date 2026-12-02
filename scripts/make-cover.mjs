// Muqova (cover): 16:9, PNG, <= 5 MiB. CRM orqali alohida yuklanadi (manifestga qo'shilmaydi). `npm run cover`
// Manba: chess_game_assets_pack/ (lokal; repoga kirmaydi). Natija: handoff/cover.png
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const PACK = 'chess_game_assets_pack';
const W = 1600;
const H = 900;
mkdirSync('handoff', { recursive: true });

// Fon: qorong'i ko'kimtir grafit, yuqori o'ngda Junior to'q sarig'i nuri, pastda xira shaxmat taxtasi qatori
const sq = 100;
let board = '';
for (let r = 0; r < 3; r++) for (let c = 0; c < 16; c++) board += `<rect x="${c * sq}" y="${H - 300 + r * sq}" width="${sq}" height="${sq}" fill="${(r + c) % 2 ? '#7B4B2A' : '#EED9B7'}"/>`;
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2650"/><stop offset="1" stop-color="#12102A"/></linearGradient>
    <radialGradient id="glow" cx="78%" cy="30%" r="55%"><stop offset="0" stop-color="#FA4F28" stop-opacity=".40"/><stop offset="1" stop-color="#FA4F28" stop-opacity="0"/></radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12102A" stop-opacity="1"/><stop offset="1" stop-color="#12102A" stop-opacity=".25"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g opacity=".5">${board}</g>
  <rect y="${H - 300}" width="${W}" height="300" fill="url(#fade)"/>
</svg>`;

const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <style>
    .t{font-family:'Segoe UI','Helvetica Neue',Arial,sans-serif;font-weight:800;fill:#F7EBDB}
    .s{font-family:'Segoe UI','Helvetica Neue',Arial,sans-serif;font-weight:600;fill:#A3A8BC}
    .c{font-family:'Segoe UI','Helvetica Neue',Arial,sans-serif;font-weight:800;fill:#fff}
    .cd{font-family:'Segoe UI','Helvetica Neue',Arial,sans-serif;font-weight:800;fill:#1E1B39}
  </style>
  <text class="t" x="96" y="420" font-size="150" letter-spacing="2">SHAXMAT</text>
  <text class="s" x="100" y="495" font-size="54">Chess  ·  Шахматы</text>
  <g>
    <rect x="96" y="570" width="170" height="64" rx="32" fill="#FA4F28"/><text class="cd" x="181" y="613" font-size="30" text-anchor="middle">PvP</text>
    <rect x="282" y="570" width="170" height="64" rx="32" fill="#2FA84F"/><text class="c" x="367" y="613" font-size="30" text-anchor="middle">Easy</text>
    <rect x="468" y="570" width="190" height="64" rx="32" fill="#6C47FF"/><text class="c" x="563" y="613" font-size="30" text-anchor="middle">Normal</text>
    <rect x="674" y="570" width="170" height="64" rx="32" fill="#FF8B71"/><text class="cd" x="759" y="613" font-size="30" text-anchor="middle">Hard</text>
  </g>
</svg>`;

const badge = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="124"><rect width="360" height="124" rx="30" fill="#fff"/></svg>`;

const piece = (name, h) => sharp(join(PACK, '04_2d_pieces', `2d_${name}.png`)).resize({ height: h }).toBuffer();
const mascot = sharp(join(PACK, 'mascot', 'mascot-success.png')).resize({ height: 540 }).toBuffer();
const logo = sharp(join(PACK, 'brand', 'junior-logo-original.png')).resize({ height: 90 }).toBuffer();

const [king, queen, mas, lg] = await Promise.all([piece('white_king', 600), piece('black_queen', 520), mascot, logo]);

await sharp(Buffer.from(bg))
  .composite([
    { input: Buffer.from(text), left: 0, top: 0 },
    { input: Buffer.from(badge), left: 96, top: 70 },
    { input: lg, left: 130, top: 87 },
    { input: queen, left: 840, top: 130 },
    { input: king, left: 990, top: 80 },
    { input: mas, left: 1090, top: 330 },
  ])
  .png({ compressionLevel: 9 })
  .toFile('handoff/cover.png');

const meta = await sharp('handoff/cover.png').metadata();
console.log(`handoff/cover.png: ${meta.width}x${meta.height}, ${(statSync('handoff/cover.png').size / 1024).toFixed(0)} KB`);
