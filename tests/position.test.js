import test from 'node:test';
import assert from 'node:assert/strict';
import { Position, START_FEN } from '../src/engine/position.js';

const KIWIPETE = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';

// ---------- FEN ----------

test('fromFen() default = boshlang\'ich pozitsiya, toFen() aylanma', () => {
  const pos = Position.fromFen();
  assert.equal(pos.toFen(), START_FEN);
  assert.equal(pos.turn, 'w');
});

test('FEN aylanmasi: har xil pozitsiyalar o\'zgarmaydi', () => {
  const fens = [
    KIWIPETE,
    '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
    'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',
    'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2',
  ];
  for (const fen of fens) assert.equal(Position.fromFen(fen).toFen(), fen);
});

test('FEN: 4 maydonli qisqa shakl qabul qilinadi (0 va 1 qo\'yiladi)', () => {
  const pos = Position.fromFen('4k3/8/8/8/8/8/8/4K3 w - -');
  assert.equal(pos.toFen(), '4k3/8/8/8/8/8/8/4K3 w - - 0 1');
});

test('FEN: noto\'g\'ri kirishlar Error tashlaydi', () => {
  const bad = [
    '',
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP w KQkq - 0 1',                 // 7 qator
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNX w KQkq - 0 1',         // noma'lum belgi
    'rnbqkbnr/ppppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',        // qator juda uzun
    'rnbqkbn/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',          // qator qisqa
    '4k3/8/8/8/8/8/8/8 w - - 0 1',                                      // oq qirol yo'q
    '4k3/4k3/8/8/8/8/8/4K3 w - - 0 1',                                  // ikkita qora qirol
    'P3k3/8/8/8/8/8/8/4K3 w - - 0 1',                                   // piyoda 8-qatorda
    '4k3/8/8/8/8/8/8/4K3 x - - 0 1',                                    // navbat noto'g'ri
    '4k3/8/8/8/8/8/8/4K3 w - - 0 0',                                    // yurish raqami 0
    '4k3/4R3/8/8/8/8/8/4K3 w - - 0 1',                                  // navbat oq, lekin qora shoh ostida
  ];
  for (const fen of bad) assert.throws(() => Position.fromFen(fen), Error, fen);
});

test('FEN: asossiz rokirovka huquqi va en passant tashlab yuboriladi', () => {
  // Rux yo'q, lekin K ko'rsatilgan; en passant katagi noto'g'ri
  const pos = Position.fromFen('4k3/8/8/8/8/8/8/4K3 w KQkq e6 0 1');
  assert.equal(pos.toFen(), '4k3/8/8/8/8/8/8/4K3 w - - 0 1');
});

// ---------- Yurishlar ----------

test('legalMoves(): boshlang\'ich pozitsiyada 20 ta, to\'g\'ri shaklda', () => {
  const pos = Position.fromFen();
  const moves = pos.legalMoves();
  assert.equal(moves.length, 20);
  const e4 = moves.find((m) => m.from === 'e2' && m.to === 'e4');
  assert.deepEqual(e4, { from: 'e2', to: 'e4', color: 'w', piece: 'p', flags: 'b', san: 'e4' });
  const nf3 = moves.find((m) => m.from === 'g1' && m.to === 'f3');
  assert.deepEqual(nf3, { from: 'g1', to: 'f3', color: 'w', piece: 'n', flags: 'n', san: 'Nf3' });
});

test('legalMovesFrom(): faqat shu katakdan', () => {
  const pos = Position.fromFen();
  assert.equal(pos.legalMovesFrom('e2').length, 2);
  assert.equal(pos.legalMovesFrom('a1').length, 0);   // rux o'z donalari bilan o'ralgan
  assert.equal(pos.legalMovesFrom('e5').length, 0);   // bo'sh katak
  assert.equal(pos.legalMovesFrom('zz').length, 0);   // noto'g'ri katak
});

test('makeMove(): obyekt va "e2e4" shakllari, qaytgan yurish', () => {
  const a = Position.fromFen();
  const ra = a.makeMove({ from: 'e2', to: 'e4' });
  assert.equal(ra.flags, 'b');
  assert.equal(a.toFen(), 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1');
  const b = Position.fromFen();
  b.makeMove('e2e4');
  assert.equal(b.toFen(), a.toFen());
  assert.equal(a.turn, 'b');
});

test('makeMove(): noqonuniy yurishlar Error tashlaydi va holat o\'zgarmaydi', () => {
  const pos = Position.fromFen();
  for (const mv of ['e2e5', 'e7e5', 'a1a2', 'zz', 'e2e4x', { from: 'e2' }, null]) {
    assert.throws(() => pos.makeMove(mv), Error);
  }
  assert.equal(pos.toFen(), START_FEN);
});

test('unmakeMove(): har bir yurishdan keyin FEN aynan tiklanadi', () => {
  const pos = Position.fromFen(KIWIPETE);
  const before = pos.toFen();
  for (const m of pos.legalMoves()) {
    pos.makeMove(m.promotion ? m : { from: m.from, to: m.to });
    assert.equal(pos.unmakeMove(), true);
    assert.equal(pos.toFen(), before);
  }
  assert.equal(pos.unmakeMove(), false);                // tarix bo'sh
});

test('unmakeMove(): uzun ketma-ketlikdan keyin boshlang\'ich holatga qaytadi', () => {
  const pos = Position.fromFen();
  const seq = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'e1g1', 'f6e4', 'd2d4', 'e5d4'];
  for (const m of seq) pos.makeMove(m);
  assert.equal(pos.plyCount, seq.length);
  for (let i = 0; i < seq.length; i++) assert.equal(pos.unmakeMove(), true);
  assert.equal(pos.toFen(), START_FEN);
});

test('rokirovka: ikkala tomon, rux ko\'chadi, huquq yo\'qoladi', () => {
  const pos = Position.fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const m = pos.makeMove('e1g1');
  assert.equal(m.flags, 'k');
  assert.equal(pos.toFen(), 'r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1');
  const q = pos.makeMove('e8c8');
  assert.equal(q.flags, 'q');
  assert.equal(pos.toFen(), '2kr3r/8/8/8/8/8/8/R4RK1 w - - 2 2');
  pos.unmakeMove(); pos.unmakeMove();
  assert.equal(pos.toFen(), 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
});

test('rokirovka: o\'tadigan katak hujum ostida yoki shoh ostida bo\'lsa mumkin emas', () => {
  const targets = (fen) => Position.fromFen(fen).legalMoves().filter((m) => m.flags === 'k' || m.flags === 'q').map((m) => m.to);
  assert.deepEqual(targets('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1').sort(), ['c1', 'g1']);
  assert.deepEqual(targets('4k3/8/8/8/8/5r2/8/R3K2R w KQ - 0 1'), ['c1']);      // f1 hujum ostida → qisqa rokirovka yo'q
  assert.deepEqual(targets('4k3/8/8/8/8/2r5/8/R3K2R w KQ - 0 1'), ['g1']);      // c1 hujum ostida → uzun rokirovka yo'q
  assert.deepEqual(targets('4k3/8/8/8/8/4r3/8/R3K2R w KQ - 0 1'), []);          // shoh ostida
  // b1 hujum ostida bo'lishi uzun rokirovkani to'smaydi (qirol u orqali o'tmaydi)
  assert.deepEqual(targets('4k3/8/8/8/8/1r6/8/R3K3 w Q - 0 1'), ['c1']);
  // oradagi katak band
  assert.deepEqual(targets('4k3/8/8/8/8/8/8/RN2K2R w KQ - 0 1'), ['g1']);
});

test('rokirovka huquqi: qirol/rux yurgach yoki rux uzilgach yo\'qoladi', () => {
  const pos = Position.fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  pos.makeMove('h1h2');                                   // oq K-tomoni yo'qoladi
  assert.equal(pos.toFen().split(' ')[2], 'Qkq');
  pos.makeMove('a8a1');                                   // rux ruxni uradi: oq Q va qora q yo'qoladi
  assert.equal(pos.toFen().split(' ')[2], 'k');
});

test('en passant: faqat darhol keyingi yurishda, taxtadan piyoda olinadi, unmake tiklaydi', () => {
  const pos = Position.fromFen('4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1');
  pos.makeMove('e2e4');
  assert.equal(pos.toFen(), '4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1');
  const ep = pos.legalMoves().find((m) => m.to === 'e3');
  assert.equal(ep.flags, 'e');
  assert.equal(ep.captured, 'p');
  const after = pos.toFen();
  pos.makeMove('d4e3');
  assert.equal(pos.toFen(), '4k3/8/8/8/8/4p3/8/4K3 w - - 0 2');
  pos.unmakeMove();
  assert.equal(pos.toFen(), after);
});

test('en passant: ko\'p tutilgan pozitsiyada (qirol gorizontal shoh ostida qoladi) mumkin emas', () => {
  // Oq qirol a5 da, qora rux h5 da; c5 va d5 piyodalari ep dan keyin ikkalasi ham yo'qolib, qirol ochilib qoladi
  const pos = Position.fromFen('8/8/8/KPp4r/8/8/8/4k3 w - c6 0 1');
  assert.equal(pos.legalMoves().some((m) => m.from === 'b5' && m.to === 'c6'), false);
});

test('en passant huquqi faqat bitta yarim yurishga: keyingi yurishda ep katagi tozalanadi', () => {
  const pos = Position.fromFen();
  pos.makeMove('e2e4');
  pos.makeMove('g8f6');
  assert.equal(pos.toFen().split(' ')[3], '-');
});

test('promotion: 4 variant, tur ko\'rsatilmasa Error, unmake piyodani qaytaradi', () => {
  const pos = Position.fromFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  const promos = pos.legalMoves().filter((m) => m.from === 'a7');
  assert.deepEqual(promos.map((m) => m.promotion).sort(), ['b', 'n', 'q', 'r']);
  assert.ok(promos.every((m) => m.flags === 'p'));
  assert.throws(() => pos.makeMove('a7a8'), /Promotion/);
  assert.throws(() => pos.makeMove({ from: 'a7', to: 'a8', promotion: 'k' }), Error);
  pos.makeMove({ from: 'a7', to: 'a8', promotion: 'n' });
  assert.equal(pos.toFen(), 'N3k3/8/8/8/8/8/8/4K3 b - - 0 1');
  pos.unmakeMove();
  assert.equal(pos.toFen(), '4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  pos.makeMove('a7a8q');
  assert.equal(pos.pieceAt('a8').type, 'q');
});

test('promotion bilan urish: flags "cp", captured to\'g\'ri', () => {
  const pos = Position.fromFen('1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  const m = pos.legalMoves().find((x) => x.to === 'b8' && x.promotion === 'q');
  assert.equal(m.flags, 'cp');
  assert.equal(m.captured, 'n');
});

// ---------- Shoh, qirol xavfsizligi ----------

test('inCheck(): shoh va pin', () => {
  assert.equal(Position.fromFen().inCheck(), false);
  assert.equal(Position.fromFen('4k3/8/8/8/8/8/4r3/4K3 w - - 0 1').inCheck(), true);
  const pos = Position.fromFen('4k3/8/8/8/8/8/4r3/4K3 w - - 0 1');
  // Shoh ostida: d2 va f2 rux chizig'ida, shuning uchun faqat d1, f1 va ruxni urish (e2) legal
  assert.deepEqual(pos.legalMoves().map((m) => m.to).sort(), ['d1', 'e2', 'f1']);
});

test('pin: bog\'langan dona faqat chiziq bo\'ylab yura oladi', () => {
  // e2 dagi oq ot e1 qirolni qora rux e8 dan himoya qiladi → ot yura olmaydi
  const pos = Position.fromFen('4r1k1/8/8/8/8/8/4N3/4K3 w - - 0 1');
  assert.equal(pos.legalMovesFrom('e2').length, 0);
  // e2 dagi oq rux ham shu chiziqda yura oladi
  const pos2 = Position.fromFen('4r1k1/8/8/8/8/8/4R3/4K3 w - - 0 1');
  assert.deepEqual(pos2.legalMovesFrom('e2').map((m) => m.to).sort(), ['e3', 'e4', 'e5', 'e6', 'e7', 'e8']);
});

test('pieceAt(): boshlang\'ich pozitsiya', () => {
  const pos = Position.fromFen();
  assert.deepEqual(pos.pieceAt('e1'), { color: 'w', type: 'k' });
  assert.deepEqual(pos.pieceAt('d8'), { color: 'b', type: 'q' });
  assert.equal(pos.pieceAt('e4'), null);
  assert.equal(pos.pieceAt('x9'), null);
});

// ---------- Perft yordamchisi ----------

test('divide(): yig\'indisi perft ga teng', () => {
  const pos = Position.fromFen(KIWIPETE);
  const d = pos.divide(3);
  assert.equal(Object.keys(d).length, 48);
  assert.equal(Object.values(d).reduce((a, b) => a + b, 0), 97862);
  assert.ok('e1g1' in d && 'e1c1' in d);                         // ikkala rokirovka ro'yxatda
});

test('perft(0) = 1; perft pozitsiyani o\'zgartirmaydi', () => {
  const pos = Position.fromFen(KIWIPETE);
  assert.equal(pos.perft(0), 1);
  pos.perft(3);
  assert.equal(pos.toFen(), KIWIPETE);
  assert.equal(pos.plyCount, 0);
});
