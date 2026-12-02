import test from 'node:test';
import assert from 'node:assert/strict';
import { Position } from '../src/engine/position.js';

const play = (pos, moves) => { for (const m of moves) pos.makeMove(m); return pos; };
const NOT_OVER = { over: false, result: null, reason: null };

// ---------- Mot ----------

test('mot: "ahmoq mati" — oq mot qilindi, qora g\'alaba (0-1)', () => {
  const pos = play(Position.fromFen(), ['f2f3', 'e7e5', 'g2g4', 'd8h4']);
  assert.deepEqual(pos.status(), { over: true, result: '0-1', reason: 'checkmate' });
});

test('mot: "cho\'pon mati" — qora mot qilindi, oq g\'alaba (1-0)', () => {
  const pos = play(Position.fromFen(), ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7']);
  assert.deepEqual(pos.status(), { over: true, result: '1-0', reason: 'checkmate' });
});

test('mot: orqa qator moti va mot oldidagi pozitsiya hali tugamagan', () => {
  const pos = Position.fromFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
  assert.deepEqual(pos.status(), NOT_OVER);
  pos.makeMove('a1a8');
  assert.deepEqual(pos.status(), { over: true, result: '1-0', reason: 'checkmate' });
  pos.unmakeMove();
  assert.deepEqual(pos.status(), NOT_OVER);
});

test('mot: shoh ostida, lekin qochib/urib/yopib bo\'ladi — mot emas', () => {
  // Qochish: oq qirol g5 da, qora Kf7/Kg7/Kh7 ga o'ta oladi
  const escape = Position.fromFen('R5k1/8/8/6K1/8/8/8/8 b - - 0 1');
  assert.equal(escape.inCheck(), true);
  assert.deepEqual(escape.status(), NOT_OVER);
  // Urish: rux d8 ni qora farzin d1 dan uradi
  const capture = Position.fromFen('3R2k1/5ppp/8/8/8/8/7K/3q4 b - - 0 1');
  assert.equal(capture.inCheck(), true);
  assert.deepEqual(capture.status(), NOT_OVER);
  assert.ok(capture.legalMoves().some((m) => m.san === 'Qxd8+' || m.san === 'Qxd8'));
  // Yopish: fil c7 rux va qirol orasiga (b8 yoki d8) o'ta oladi
  const block = Position.fromFen('R5k1/2b2ppp/8/8/8/8/8/6K1 b - - 0 1');
  assert.equal(block.inCheck(), true);
  assert.deepEqual(block.status(), NOT_OVER);
  assert.deepEqual(block.legalMoves().map((m) => m.san).sort(), ['Bb8', 'Bd8']);
  // Yopadigan dona yo'q va qirol o'z piyodalari bilan o'ralgan — mot
  const mate = Position.fromFen('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1');
  assert.equal(mate.inCheck(), true);
  assert.equal(mate.status().reason, 'checkmate');
});

// ---------- Pat ----------

test('pat: bir nechta klassik pozitsiya → 1/2-1/2', () => {
  const fens = [
    '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
    '5k2/5P2/5K2/8/8/8/8/8 b - - 0 1',
    '7k/8/6Q1/8/8/8/8/K7 b - - 0 1',
  ];
  for (const fen of fens) {
    const pos = Position.fromFen(fen);
    assert.equal(pos.inCheck(), false, fen);
    assert.deepEqual(pos.status(), { over: true, result: '1/2-1/2', reason: 'stalemate' }, fen);
  }
});

test('pat: yurishdan keyin paydo bo\'ladi va unmake bilan yo\'qoladi', () => {
  const pos = Position.fromFen('7k/8/4Q3/8/8/8/8/K7 w - - 0 1');
  assert.deepEqual(pos.status(), NOT_OVER);
  pos.makeMove('e6f7');                       // Qf7: qora qirol h8 pat
  assert.equal(pos.status().reason, 'stalemate');
  pos.unmakeMove();
  assert.deepEqual(pos.status(), NOT_OVER);
});

test('pat emas: qirolda yurish bor (Kh7) yoki boshqa dona yura oladi', () => {
  assert.deepEqual(Position.fromFen('7k/8/4Q3/8/8/8/8/K7 b - - 0 1').status(), NOT_OVER);
  // Qirol yurolmaydi, lekin piyoda yura oladi → pat emas
  assert.deepEqual(Position.fromFen('7k/5Q2/6K1/8/8/8/p7/8 b - - 0 1').status(), NOT_OVER);
});

// ---------- Yetarsiz material ----------

test('yetarsiz material: KvK, KNvK, KBvK, bir rangli fillar → durang', () => {
  const fens = [
    '4k3/8/8/8/8/8/8/4K3 w - - 0 1',
    '4k3/8/8/8/8/8/8/3NK3 w - - 0 1',
    '4k3/8/8/8/8/8/8/3BK3 w - - 0 1',
    '4kb2/8/8/8/8/8/8/2B1K3 w - - 0 1',       // c1 va f8 — ikkalasi to'q katak
  ];
  for (const fen of fens) {
    assert.deepEqual(Position.fromFen(fen).status(), { over: true, result: '1/2-1/2', reason: 'insufficient' }, fen);
  }
});

test('yetarsiz material emas: piyoda, rux, farzin, ikki ot, turli rangli fillar, fil+ot', () => {
  const fens = [
    '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',
    '4k3/8/8/8/8/8/8/R3K3 w - - 0 1',
    '4k3/8/8/8/8/8/8/Q3K3 w - - 0 1',
    '4k3/8/8/8/8/8/8/2N1KN2 w - - 0 1',
    '2b1k3/8/8/8/8/8/8/2B1K3 w - - 0 1',      // c1 to'q, c8 och katak
    '4k3/8/8/8/8/8/8/1NB1K3 w - - 0 1',
    '4kn2/8/8/8/8/8/8/3BK3 w - - 0 1',        // KB vs KN — selfmat mumkin, durang emas
  ];
  for (const fen of fens) assert.equal(Position.fromFen(fen).status().over, false, fen);
});

test('yetarsiz material: oxirgi urish bilan paydo bo\'lganda ham hisoblanadi', () => {
  const pos = Position.fromFen('4k3/8/8/8/8/8/3n4/2B1K3 w - - 0 1');
  assert.equal(pos.status().over, false);      // fil + raqibda ot: hali durang emas
  pos.makeMove('c1d2');                        // Bxd2: fil va qirol qoladi, raqibda faqat qirol
  assert.deepEqual(pos.status(), { over: true, result: '1/2-1/2', reason: 'insufficient' });
});

test('hasMatingMaterial(): rang bo\'yicha alohida (vaqt tugash qoidasi uchun)', () => {
  const fen = (s) => Position.fromFen(s);
  const p1 = fen('4k3/8/8/8/8/8/8/3NK3 w - - 0 1');
  assert.equal(p1.hasMatingMaterial('w'), false);   // KN
  assert.equal(p1.hasMatingMaterial('b'), false);   // yalang qirol
  const p2 = fen('4k3/p7/8/8/8/8/8/4K3 w - - 0 1');
  assert.equal(p2.hasMatingMaterial('b'), true);    // piyoda → farzin bo'lishi mumkin
  assert.equal(p2.hasMatingMaterial('w'), false);
  assert.equal(fen('4k3/8/8/8/8/8/8/2N1KN2 w - - 0 1').hasMatingMaterial('w'), true);   // KNN: hamkorlikda mot mumkin
  assert.equal(fen('4k3/8/8/8/8/8/8/1NB1K3 w - - 0 1').hasMatingMaterial('w'), true);   // KBN
  assert.equal(fen('2b1k3/8/8/8/8/8/8/2B1K3 w - - 0 1').hasMatingMaterial('w'), true);  // turli rangli fillar
  assert.equal(fen('4kn2/8/8/8/8/8/8/3BK3 w - - 0 1').hasMatingMaterial('w'), true);    // fil + raqibda ot
  assert.equal(fen('4k3/8/8/8/8/8/8/3BK3 w - - 0 1').hasMatingMaterial('w'), false);
  assert.throws(() => p1.hasMatingMaterial('x'), Error);
});

// ---------- 50 yurish ----------

test('50 yurish: halfmove 99 → 100 bo\'lganda durang', () => {
  const pos = Position.fromFen('4k3/8/8/8/8/8/8/R3K3 w - - 99 80');
  assert.deepEqual(pos.status(), NOT_OVER);
  pos.makeMove('a1a2');
  assert.equal(pos.halfmove, 100);
  assert.deepEqual(pos.status(), { over: true, result: '1/2-1/2', reason: 'fifty' });
});

test('50 yurish: piyoda yurishi yoki urish hisoblagichni nolga tushiradi', () => {
  const pawn = Position.fromFen('4k3/8/8/8/8/8/P7/4K3 w - - 99 80');
  pawn.makeMove('a2a3');
  assert.equal(pawn.halfmove, 0);
  assert.equal(pawn.status().over, false);
  const cap = Position.fromFen('4k3/8/8/8/8/r7/8/R3K3 w - - 99 80');
  cap.makeMove('a1a3');
  assert.equal(cap.halfmove, 0);
  assert.equal(cap.status().over, false);
});

test('50 yurish: 100-yarim yurishda mot bersa — mot ustun', () => {
  const pos = Position.fromFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 99 80');
  pos.makeMove('a1a8');
  assert.equal(pos.halfmove, 100);
  assert.deepEqual(pos.status(), { over: true, result: '1-0', reason: 'checkmate' });
});

// ---------- 3 marta takrorlanish ----------

const SHUFFLE = ['g1f3', 'g8f6', 'f3g1', 'f6g8'];

test('takrorlanish: boshlang\'ich pozitsiya 3-marta → durang (8 yarim yurishdan keyin), 2-martasida emas', () => {
  const pos = Position.fromFen();
  assert.equal(pos.repetitionCount(), 1);
  play(pos, SHUFFLE);
  assert.equal(pos.repetitionCount(), 2);
  assert.deepEqual(pos.status(), NOT_OVER);
  play(pos, SHUFFLE);
  assert.equal(pos.repetitionCount(), 3);
  assert.deepEqual(pos.status(), { over: true, result: '1/2-1/2', reason: 'repetition' });
  pos.unmakeMove();
  assert.equal(pos.repetitionCount(), 2);                  // 7 yarim yurish: bu pozitsiya 3-yarim yurishdagi bilan bir xil (2-marta)
  assert.deepEqual(pos.status(), NOT_OVER);
});

test('takrorlanish: navbat boshqa bo\'lsa pozitsiya teng emas', () => {
  const pos = Position.fromFen();
  play(pos, ['g1f3', 'g8f6', 'f3g1']);                      // taxta qora yurishidan oldingi: oq qaytdi, lekin qora hali g8 ga qaytmagan
  assert.equal(pos.repetitionCount(), 1);
});

test('takrorlanish: rokirovka huquqi yo\'qolsa pozitsiya boshqa; to\'liq tsikl faqat 12-yarim yurishda durang', () => {
  const pos = Position.fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const cycle = ['e1e2', 'e8e7', 'e2e1', 'e7e8'];
  play(pos, cycle);                                         // taxta bir xil, lekin huquqlar yo'q → boshlang'ichdan farq qiladi
  assert.equal(pos.repetitionCount(), 1);
  play(pos, cycle);
  assert.equal(pos.repetitionCount(), 2);
  assert.deepEqual(pos.status(), NOT_OVER);
  play(pos, cycle);
  assert.equal(pos.repetitionCount(), 3);
  assert.equal(pos.status().reason, 'repetition');
});

test('takrorlanish: qaytarib bo\'lmaydigan yurish (piyoda) hisobni yangilaydi', () => {
  const pos = Position.fromFen();
  play(pos, ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'e2e4', 'e7e5']);
  play(pos, ['g1f3', 'g8f6', 'f3g1', 'f6g8']);              // e4/e5 dan keyingi pozitsiya 2-marta
  assert.equal(pos.repetitionCount(), 2);
  assert.deepEqual(pos.status(), NOT_OVER);
});

test('takrorlanish: transpozitsiya — yurish tartibi boshqa, pozitsiya bir xil → xesh teng', () => {
  const a = play(Position.fromFen(), ['e2e4', 'e7e5', 'g1f3', 'b8c6']);
  const b = play(Position.fromFen(), ['g1f3', 'b8c6', 'e2e4', 'e7e5']);
  assert.equal(a.hash, b.hash);
  assert.notEqual(a.hash, Position.fromFen().hash);
});

// ---------- Zobrist xesh ----------

test('xesh: en passant faqat urish mumkin bo\'lsa hisobga olinadi', () => {
  // Qora piyoda d4 da — e2e4 dan keyin ep mumkin → xesh ep siz variantdan farq qiladi
  const withEp = play(Position.fromFen('4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1'), ['e2e4']);
  const noEpFlag = Position.fromFen('4k3/8/8/8/3pP3/8/8/4K3 b - - 0 1');
  assert.notEqual(withEp.hash, noEpFlag.hash);
  // Yonida qora piyoda yo'q — ep nomigagina → xesh ep siz variant bilan teng
  const quiet = play(Position.fromFen(), ['e2e4']);
  const quietNoEp = Position.fromFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
  assert.equal(quiet.hash, quietNoEp.hash);
});

// Deterministik tasodifiy o'yinlar (mulberry32)
function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('xesh: incremental xesh FEN dan noldan hisoblangan xeshga teng, unmake tiklaydi (200 ta tasodifiy o\'yin)', () => {
  const random = rng(12345);
  const starts = [undefined,
    'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
    'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8'];
  let checked = 0;
  for (let g = 0; g < 200; g++) {
    const pos = Position.fromFen(starts[g % starts.length]);
    const hashes = [pos.hash];
    for (let ply = 0; ply < 80; ply++) {
      const moves = pos.legalMoves();
      if (!moves.length) break;
      const m = moves[Math.floor(random() * moves.length)];
      pos.makeMove(m.promotion ? m : { from: m.from, to: m.to });
      assert.equal(pos.hash, Position.fromFen(pos.toFen()).hash, `${pos.toFen()}`);
      hashes.push(pos.hash);
      checked++;
    }
    for (let i = hashes.length - 2; i >= 0; i--) {
      pos.unmakeMove();
      assert.equal(pos.hash, hashes[i]);
    }
  }
  assert.ok(checked > 5000);
});

test('status(): tasodifiy o\'yinlarda har doim izchil (mot/pat bo\'lsa legal yurish yo\'q, aks holda bor)', () => {
  const random = rng(777);
  let ended = 0;
  for (let g = 0; g < 100; g++) {
    const pos = Position.fromFen();
    for (let ply = 0; ply < 300; ply++) {
      const st = pos.status();
      const moves = pos.legalMoves();
      if (st.reason === 'checkmate') { assert.equal(moves.length, 0); assert.equal(pos.inCheck(), true); }
      if (st.reason === 'stalemate') { assert.equal(moves.length, 0); assert.equal(pos.inCheck(), false); }
      if (!moves.length) assert.ok(st.over && (st.reason === 'checkmate' || st.reason === 'stalemate'));
      if (st.over) { ended++; assert.ok(['1-0', '0-1', '1/2-1/2'].includes(st.result)); break; }
      const m = moves[Math.floor(random() * moves.length)];
      pos.makeMove(m.promotion ? m : { from: m.from, to: m.to });
    }
  }
  assert.ok(ended > 20);       // tasodifiy o'yinlar ko'pincha mot/yetarsiz material/takror bilan tugaydi
});
