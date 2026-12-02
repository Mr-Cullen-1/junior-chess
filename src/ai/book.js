// Kichik debyut kitobi (Hard). Chiziqlar SAN bilan yoziladi; modul yuklanganda pozitsiya xeshlariga aylantiriladi,
// shuning uchun tartib almashgan (transpozitsiya) pozitsiyalar ham topiladi. Sof JS.
import { Position } from '../engine/position.js';

const LINES = [
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7',          // Ispan
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6',            // Italyan
  'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5',          // Petrov
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6',      // Shotland
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',          // Sitsiliya, Najdorf
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7',         // Sitsiliya, Ajdaho
  'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7',           // Fransuz
  'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6',         // Karo-Kann
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6',         // Skandinav
  'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O',            // Qabul qilinmagan ferz gambiti
  'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5',           // Slav
  'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O',            // Shoh hindcha
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5',            // Nimtsovich
  'd4 Nf6 Nf3 e6 c4 b6 g3 Bb7 Bg2 Be7',            // Ferz hindcha
  'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5',         // Ingliz
  'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O',           // Reti
];

/** hash -> [UCI yurishlar] */
const BOOK = new Map();
for (const line of LINES) {
  const pos = Position.fromFen();
  for (const san of line.split(' ')) {
    const m = pos.makeMove(san);
    pos.unmakeMove();
    const uci = m.from + m.to + (m.promotion || '');
    const list = BOOK.get(pos.hash) || [];
    if (!list.includes(uci)) list.push(uci);
    BOOK.set(pos.hash, list);
    pos.makeMove(san);
  }
}

/** Kitobdagi yurish ({from, to, promotion?, san,...}) yoki null. `rng` — [0,1); legal bo'lmagan yurish hech qachon qaytmaydi. */
export function bookMove(pos, rng = Math.random) {
  const list = BOOK.get(pos.hash);
  if (!list) return null;
  const legal = pos.legalMoves();
  const ok = list.map((u) => legal.find((m) => m.from + m.to + (m.promotion || '') === u)).filter(Boolean);
  return ok.length ? ok[Math.floor(rng() * ok.length)] : null;
}

export const BOOK_POSITIONS = BOOK.size;
