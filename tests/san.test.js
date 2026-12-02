import test from 'node:test';
import assert from 'node:assert/strict';
import { Position } from '../src/engine/position.js';

const sans = (fen) => Position.fromFen(fen).legalMoves().map((m) => m.san).sort();
const sanOf = (fen, from, to, promotion) => {
  const m = Position.fromFen(fen).legalMoves().find((x) => x.from === from && x.to === to && x.promotion === promotion);
  return m && m.san;
};

// ---------- Asosiy ----------

test('SAN: boshlang\'ich pozitsiya — 20 ta noyob yurish', () => {
  const s = sans(undefined);
  assert.equal(s.length, 20);
  assert.equal(new Set(s).size, 20);
  for (const x of ['e4', 'e3', 'a3', 'h4', 'Nf3', 'Nh3', 'Nc3', 'Na3']) assert.ok(s.includes(x), x);
});

test('SAN: urish — piyoda (exd5) va dona (Nxe5), "x" belgisi', () => {
  const pos = Position.fromFen();
  pos.makeMove('e4'); pos.makeMove('d5');
  assert.equal(pos.makeMove('exd5').san, 'exd5');
  const pos2 = Position.fromFen('4k3/8/8/4p3/8/5N2/8/4K3 w - - 0 1');
  assert.equal(sanOf('4k3/8/8/4p3/8/5N2/8/4K3 w - - 0 1', 'f3', 'e5'), 'Nxe5');
  assert.equal(pos2.makeMove('Nxe5').captured, 'p');
});

test('SAN: en passant — exd6 (e.p. belgisisiz)', () => {
  assert.equal(sanOf('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 'e5', 'd6'), 'exd6');
});

test('SAN: shoh (+) va mot (#): "cho\'pon mati" ketma-ketligi', () => {
  const pos = Position.fromFen();
  const out = ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7'].map((m) => pos.makeMove(m).san);
  assert.deepEqual(out, ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#']);
  const fool = Position.fromFen();
  const last = ['f3', 'e5', 'g4', 'Qh4'].map((m) => fool.makeMove(m).san).pop();
  assert.equal(last, 'Qh4#');
  assert.equal(sanOf('4k3/8/8/8/8/8/8/4K2Q w - - 0 1', 'h1', 'h5'), 'Qh5+');
});

// ---------- Rokirovka ----------

test('SAN: rokirovka O-O va O-O-O, shoh bilan O-O-O+', () => {
  const fen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
  assert.equal(sanOf(fen, 'e1', 'g1'), 'O-O');
  assert.equal(sanOf(fen, 'e1', 'c1'), 'O-O-O');
  assert.equal(sanOf('3k4/8/8/8/8/8/8/R3K3 w Q - 0 1', 'e1', 'c1'), 'O-O-O+');   // rux d1 d8 qirolga shoh beradi
  const black = 'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1';
  assert.equal(sanOf(black, 'e8', 'g8'), 'O-O');
  assert.equal(sanOf(black, 'e8', 'c8'), 'O-O-O');
});

// ---------- Promotion ----------

test('SAN: promotion — e8=Q, shoh bilan, urish bilan, mot bilan', () => {
  const fen = '4k3/P7/8/8/8/8/8/4K3 w - - 0 1';
  assert.equal(sanOf(fen, 'a7', 'a8', 'q'), 'a8=Q+');       // 8-qatorda qirolga shoh
  assert.equal(sanOf(fen, 'a7', 'a8', 'r'), 'a8=R+');
  assert.equal(sanOf(fen, 'a7', 'a8', 'b'), 'a8=B');
  assert.equal(sanOf(fen, 'a7', 'a8', 'n'), 'a8=N');
  const cap = '1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1';
  assert.equal(sanOf(cap, 'a7', 'b8', 'q'), 'axb8=Q+');
  assert.equal(sanOf(cap, 'a7', 'b8', 'n'), 'axb8=N');
  assert.equal(sanOf('6k1/P4ppp/8/8/8/8/8/4K3 w - - 0 1', 'a7', 'a8', 'q'), 'a8=Q#');
});

// ---------- Noaniqlik ----------

test('SAN noaniqlik: fayl bo\'yicha (Nbd2 / Nfd2)', () => {
  assert.deepEqual(sans('4k3/8/8/8/8/8/8/1N3N1K w - - 0 1').filter((s) => s.endsWith('d2')), ['Nbd2', 'Nfd2']);
});

test('SAN noaniqlik: qator bo\'yicha (R1a3 / R5a3)', () => {
  assert.deepEqual(sans('4k3/8/8/R7/8/8/8/R3K3 w - - 0 1').filter((s) => s.endsWith('a3')), ['R1a3', 'R5a3']);
});

test('SAN noaniqlik: fayl ham, qator ham kerak (Qa1c3) va faqat bittasi yetsa (Q3c3, Qcc3)', () => {
  const fen = '4k3/8/8/8/8/Q7/8/Q1Q1K3 w - - 0 1';
  assert.equal(sanOf(fen, 'a1', 'c3'), 'Qa1c3');   // a3 bilan fayl, c1 bilan qator umumiy
  assert.equal(sanOf(fen, 'a3', 'c3'), 'Q3c3');    // a1 bilan fayl umumiy → qator
  assert.equal(sanOf(fen, 'c1', 'c3'), 'Qcc3');    // a1 bilan qator umumiy → fayl
});

test('SAN noaniqlik: pin bo\'lgan dona noaniqlik tug\'dirmaydi (faqat legal yurishlar sanaladi)', () => {
  // Nb1 rux h1 tomonidan a1 qirolga pin qilingan; faqat Nf3 d2 ga bora oladi
  const fen = '4k3/8/8/8/8/5N2/8/KN5r w - - 0 1';
  assert.equal(sanOf(fen, 'f3', 'd2'), 'Nd2');
  assert.equal(sanOf(fen, 'b1', 'd2'), undefined);
});

test('SAN noaniqlik: piyodalar fayl bilan yoziladi (exd5 / cxd5), noyob bo\'lsa ham', () => {
  const s = sans('4k3/8/8/3p4/2P1P3/8/8/4K3 w - - 0 1');
  assert.ok(s.includes('cxd5') && s.includes('exd5'));
});

// ---------- makeMove(SAN) ----------

test('makeMove(SAN): oddiy, urish, rokirovka (0-0 ham), promotion; +/# va "=" ixtiyoriy', () => {
  const pos = Position.fromFen('r3k2r/P6p/8/8/8/8/8/R3K2R w KQkq - 0 1');
  assert.equal(pos.makeMove('O-O').san, 'O-O');
  assert.equal(pos.makeMove('0-0-0').san, 'O-O-O');
  // Qora rux d8 ga ketdi, qirol c8 da; a8 bo'sh. "=" siz yozilgan promotion ham qabul qilinadi
  assert.equal(pos.makeMove('a8Q').san, 'a8=Q+');
});

test('makeMove(SAN): "=" bilan va "=" siz promotion bir xil yurish', () => {
  const a = Position.fromFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  const b = Position.fromFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  a.makeMove('a8=N');
  b.makeMove('a8N');
  assert.equal(a.toFen(), b.toFen());
});

test('makeMove(SAN): noaniq yoki noqonuniy SAN Error tashlaydi, holat o\'zgarmaydi', () => {
  const pos = Position.fromFen('4k3/8/8/8/8/8/8/1N3N1K w - - 0 1');
  const before = pos.toFen();
  for (const bad of ['Nd2', 'Nxd2', 'Qd2', 'e4', 'Nb1d2x', 'zzz', '']) assert.throws(() => pos.makeMove(bad), Error, bad);
  assert.equal(pos.toFen(), before);
  assert.equal(pos.makeMove('Nbd2').san, 'Nbd2');
});

test('makeMove(SAN): +/# belgilari noto\'g\'ri bo\'lsa ham yurish topiladi', () => {
  const pos = Position.fromFen();
  ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6'].forEach((m) => pos.makeMove(m));
  assert.equal(pos.makeMove('Qxf7').san, 'Qxf7#');
  const pos2 = Position.fromFen();
  ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6'].forEach((m) => pos2.makeMove(m));
  assert.equal(pos2.makeMove('Qxf7+!!').san, 'Qxf7#');
});

// ---------- Xossalar (property) ----------

function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('SAN xossalari (tasodifiy o\'yinlarda): noyob; makeMove(san) obyekt bilan bir xil natija; + faqat shoh, # faqat mot', () => {
  const random = rng(2026);
  let checked = 0;
  for (let g = 0; g < 60; g++) {
    const pos = Position.fromFen();
    for (let ply = 0; ply < 120; ply++) {
      const moves = pos.legalMoves();
      if (!moves.length) break;
      const all = moves.map((m) => m.san);
      assert.equal(new Set(all).size, all.length, `takror SAN: ${pos.toFen()}`);
      // Har bir SAN o'zi bilan bir xil yurishni topadi
      const pick = moves[Math.floor(random() * moves.length)];
      const viaSan = Position.fromFen(pos.toFen());
      viaSan.makeMove(pick.san);
      const viaObj = Position.fromFen(pos.toFen());
      viaObj.makeMove(pick.promotion ? pick : { from: pick.from, to: pick.to });
      assert.equal(viaSan.toFen(), viaObj.toFen(), `${pos.toFen()} ${pick.san}`);
      // Qo'shimcha belgilar
      const suffix = pick.san.endsWith('#') ? '#' : pick.san.endsWith('+') ? '+' : '';
      assert.equal(viaObj.inCheck(), suffix !== '', `${pick.san} @ ${pos.toFen()}`);
      assert.equal(suffix === '#', viaObj.inCheck() && !viaObj.legalMoves().length, `${pick.san} @ ${pos.toFen()}`);
      pos.makeMove(pick.promotion ? pick : { from: pick.from, to: pick.to });
      checked++;
    }
  }
  assert.ok(checked > 2000);
});
