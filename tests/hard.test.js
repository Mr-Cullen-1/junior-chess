import test from 'node:test';
import assert from 'node:assert/strict';
import { Position } from '../src/engine/position.js';
import { evaluate } from '../src/ai/eval.js';
import { bestMove, createSearch, MATE } from '../src/ai/search.js';
import { LEVELS } from '../src/ai/levels.js';
import { TransTable, TT_EXACT, TT_LOWER } from '../src/ai/tt.js';
import { bookMove, BOOK_POSITIONS } from '../src/ai/book.js';

function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const uci = (m) => m.from + m.to + (m.promotion || '');
const KIWIPETE = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';
const NOBOOK = { ...LEVELS.hard, book: false };

// ---------- transposition table ----------

test('TT: bo\'sh jadvalda topilmaydi; yozilgan topiladi; boshqa kalit topilmaydi', () => {
  const tt = new TransTable(8);
  assert.equal(tt.find(123, 456), -1);
  tt.store(123, 456, 5, TT_EXACT, 77, 999);
  const i = tt.find(123, 456);
  assert.ok(i >= 0);
  assert.equal(tt.score[i], 77); assert.equal(tt.depth[i], 5); assert.equal(tt.flag[i], TT_EXACT); assert.equal(tt.move[i], 999);
  assert.equal(tt.find(123, 457), -1);          // lo bir xil, hi boshqa
});

test('TT: chuqurroq yozuv sayozi bilan almashtirilmaydi; teng/chuqurroq almashtiradi; bir xil pozitsiyada eski yurish saqlanadi', () => {
  const tt = new TransTable(4);
  const lo = 3;
  tt.store(lo, 1, 6, TT_EXACT, 10, 55);
  tt.store(lo + 16, 2, 3, TT_EXACT, 99, 66);     // boshqa pozitsiya, bir xil indeks, sayoz — yozilmaydi
  assert.equal(tt.find(lo + 16, 2), -1);
  assert.ok(tt.find(lo, 1) >= 0);
  tt.store(lo + 16, 2, 6, TT_LOWER, 5, 66);      // teng chuqurlik — almashtiradi
  assert.equal(tt.find(lo, 1), -1);
  const i = tt.find(lo + 16, 2);
  assert.equal(tt.move[i], 66);
  tt.store(lo + 16, 2, 7, TT_EXACT, 8, 0);       // yangi yurish yo'q — eski saqlanadi
  assert.equal(tt.move[tt.find(lo + 16, 2)], 66);
});

// ---------- debyut kitobi ----------

test('kitob: yetarli pozitsiya; boshlang\'ich pozitsiyada legal yurish; kitobdan tashqarida null', () => {
  assert.ok(BOOK_POSITIONS >= 100, `${BOOK_POSITIONS}`);
  const start = Position.fromFen();
  const seen = new Set();
  for (let s = 1; s <= 40; s++) {
    const m = bookMove(start, rng(s));
    assert.ok(m);
    assert.ok(start.legalMoves().some((x) => uci(x) === uci(m)));
    seen.add(m.san);
  }
  assert.ok(['e4', 'd4', 'c4', 'Nf3'].every((s) => seen.has(s)), `xilma-xillik: ${[...seen]}`);
  assert.equal(bookMove(Position.fromFen(KIWIPETE), () => 0), null);
});

test('kitob: tartib almashgan (transpozitsiya) pozitsiyani ham topadi; har chiziqning har yurishi legal', () => {
  const a = Position.fromFen();
  ['d4', 'Nf6', 'c4', 'e6', 'Nc3'].forEach((s) => a.makeMove(s));
  const b = Position.fromFen();
  ['c4', 'Nf6', 'd4', 'e6', 'Nc3'].forEach((s) => b.makeMove(s));
  assert.equal(a.hash, b.hash);
  const ma = bookMove(a, () => 0);
  const mb = bookMove(b, () => 0);
  assert.ok(ma && mb);
  assert.equal(uci(ma), uci(mb));
  // kitob qaytargan yurish har doim legal: ko'p tasodifiy yo'lda tekshiramiz
  const r = rng(3);
  for (let g = 0; g < 30; g++) {
    const pos = Position.fromFen();
    for (let ply = 0; ply < 12; ply++) {
      const bm = bookMove(pos, r);
      if (!bm) break;
      assert.ok(pos.legalMoves().some((x) => uci(x) === uci(bm)));
      pos.makeMove(bm);
    }
  }
});

test('Hard: boshlang\'ich pozitsiyada kitobdan darhol yuradi (qidiruvsiz); kitob o\'chirilsa qidiradi', () => {
  const pos = Position.fromFen();
  const r = createSearch(pos, 'hard', { rng: rng(1) }).step();
  assert.equal(r.done, true);
  assert.equal(r.book, true);
  assert.equal(r.nodes, 0);
  const s = createSearch(pos, NOBOOK, { rng: rng(1), maxDepth: 3, timeMs: Infinity });
  let q;
  while (!(q = s.step()).done);
  assert.ok(!q.book);
  assert.ok(q.nodes > 100);
});

// ---------- 'full' baho ----------

function mirrorFen(fen) {
  const [board, turn, castling, ep, half, full] = fen.split(' ');
  const swap = (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
  const b = board.split('/').reverse().map((r) => [...r].map((c) => (/[a-zA-Z]/.test(c) ? swap(c) : c)).join('')).join('/');
  const cs = castling === '-' ? '-' : [...castling].map(swap).sort((x, y) => 'KQkq'.indexOf(x) - 'KQkq'.indexOf(y)).join('');
  const e = ep === '-' ? '-' : ep[0] + (9 - Number(ep[1]));
  return `${b} ${turn === 'w' ? 'b' : 'w'} ${cs} ${e} ${half} ${full}`;
}

test('baho (full): ranglar ko\'zgusida teng; boshlang\'ich pozitsiya 0', () => {
  assert.equal(evaluate(Position.fromFen(), 'full'), 0);
  for (const fen of [KIWIPETE, 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', '8/5pk1/8/3P4/8/6P1/5P2/4K3 w - - 0 1', '4k3/p6p/8/3Pp3/8/8/PPP2P1P/R3K2R w KQ - 0 1']) {
    assert.equal(evaluate(Position.fromFen(fen), 'full'), evaluate(Position.fromFen(mirrorFen(fen)), 'full'), fen);
  }
});

test('baho (full): tuzilma ballari aniq (full - pst, oq nuqtai nazaridan)', () => {
  const d = (fen) => evaluate(Position.fromFen(fen), 'full') - evaluate(Position.fromFen(fen), 'pst');
  assert.equal(d('4k3/8/8/3P4/8/8/8/4K3 w - - 0 1'), -14 + 74);       // yakka (-14) + o'tgan d5 (46 * 1.6, o'yin oxiri)
  assert.equal(d('4k3/8/8/8/8/P7/P7/4K3 w - - 0 1'), -12 - 28 + 13 + 22);   // qo'sh (-12), 2 yakka (-28), 2 o'tgan
  assert.equal(d('4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1'), 30);            // fil juftligi
  assert.equal(d('4k3/8/8/8/8/8/8/R3K3 w - - 0 1'), 18);              // ochiq ustundagi rux
  assert.equal(d('4k3/p7/8/8/8/8/8/R3K3 w - - 0 1'), 8 + 14 - 13);    // yarim ochiq (8), qora yakka (+14), qora o'tgan (-13)
});

// ---------- qidiruv ----------

/** Yuruvchi `n` yurishda majburiy mot qila oladimi (to'liq qidiruv, kichik pozitsiyalar uchun). */
function mateIn(pos, n) {
  for (const m of pos.legalMoves()) {
    pos.makeMove(m);
    const st = pos.status();
    let ok;
    if (st.over) ok = st.reason === 'checkmate';
    else if (n <= 1) ok = false;
    else {
      ok = true;
      for (const r of pos.legalMoves()) {
        pos.makeMove(r);
        const sub = mateIn(pos, n - 1);
        pos.unmakeMove();
        if (!sub) { ok = false; break; }
      }
    }
    pos.unmakeMove();
    if (ok) return true;
  }
  return false;
}

/** Oq: shoh + farzin (+ ba'zan rux) qora yolg'iz shohga qarshi — tasodifiy, mot-in-2 bor, mot-in-1 yo'q pozitsiyalar. */
function matePositions(count, seed) {
  const r = rng(seed);
  const files = 'abcdefgh';
  const out = [];
  for (let tried = 0; out.length < count && tried < 5000; tried++) {
    const used = new Set();
    const pick = () => { for (;;) { const s = files[Math.floor(r() * 8)] + (1 + Math.floor(r() * 8)); if (!used.has(s)) { used.add(s); return s; } } };
    const board = Array.from({ length: 8 }, () => Array(8).fill(''));
    const put = (s, c) => { board[8 - Number(s[1])][files.indexOf(s[0])] = c; };
    put(pick(), 'K'); put(pick(), 'k'); put(pick(), 'Q'); if (r() < 0.5) put(pick(), 'R');
    const fen = board.map((row) => { let o = ''; let e = 0; for (const c of row) { if (!c) e++; else { if (e) o += e; e = 0; o += c; } } return o + (e || ''); }).join('/') + ' w - - 0 1';
    let pos;
    try { pos = Position.fromFen(fen); } catch { continue; }
    if (pos.status().over || mateIn(pos, 1) || !mateIn(pos, 2)) continue;
    out.push(fen);
  }
  return out;
}

test('Hard: mot-in-2 pozitsiyalarda majburiy motga olib boruvchi yurishni topadi (kamida 8 ta tasodifiy pozitsiya)', () => {
  const fens = matePositions(8, 5);
  assert.equal(fens.length, 8);
  for (const fen of fens) {
    const pos = Position.fromFen(fen);
    const m = bestMove(pos, 'hard', { rng: () => 0, timeMs: Infinity, maxDepth: 4 });
    pos.makeMove(m);
    if (pos.status().over) { assert.equal(pos.status().reason, 'checkmate', fen); continue; }
    for (const reply of pos.legalMoves()) {
      pos.makeMove(reply);
      const forced = mateIn(pos, 1);
      pos.unmakeMove();
      assert.ok(forced, `${fen}: ${m.san} dan keyin ${reply.san} ga mot yo'q`);
    }
  }
});

test('Hard: 1 yurishlik mot, himoyasiz dona; mot balli MATE ga yaqin (yaqinroq mot yuqoriroq)', () => {
  assert.equal(uci(bestMove(Position.fromFen('6k1/8/6K1/8/8/8/8/R7 w - - 0 1'), 'hard', { rng: () => 0.5, timeMs: Infinity, maxDepth: 3 })), 'a1a8');
  assert.equal(uci(bestMove(Position.fromFen('4k3/8/8/8/3r4/8/8/3QK3 w - - 0 1'), 'hard', { rng: () => 0.5, timeMs: Infinity, maxDepth: 3 })), 'd1d4');
  const s = createSearch(Position.fromFen('6k1/8/6K1/8/8/8/8/R7 w - - 0 1'), NOBOOK, { rng: () => 0, timeMs: Infinity, maxDepth: 3 });
  let r;
  while (!(r = s.step()).done);
  assert.ok(r.score >= MATE - 10, `mot balli ${r.score}`);
});

test('Hard: bestMove va createSearch bir xil yurish beradi (vaqtsiz rejim; har xil sliceMs / splitPlies)', () => {
  for (const fen of [KIWIPETE, 'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/R3KB1R w KQ - 0 8', '8/5pk1/8/3P4/8/6P1/5P2/4K3 w - - 0 1']) {
    const ref = uci(bestMove(Position.fromFen(fen), NOBOOK, { rng: rng(4), timeMs: Infinity, maxDepth: 4 }));
    for (const [sliceMs, splitPlies] of [[0, undefined], [25, undefined], [0, 1], [0, 2], [1, 3]]) {
      const s = createSearch(Position.fromFen(fen), NOBOOK, { rng: rng(4), timeMs: Infinity, maxDepth: 4, sliceMs, splitPlies });
      let r;
      while (!(r = s.step()).done);
      assert.equal(uci(r.move), ref, `${fen} slice ${sliceMs} split ${splitPlies}`);
    }
  }
});

test('Hard: har step oxirida pozitsiya asl holatda; bo\'laklar qisqa (< 150 ms)', () => {
  const pos = Position.fromFen(KIWIPETE);
  const fen = pos.toFen();
  const hash = pos.hash;
  const s = createSearch(pos, NOBOOK, { rng: rng(1), timeMs: 400, maxDepth: 6 });
  let max = 0;
  let steps = 0;
  for (;;) {
    const t0 = performance.now();
    const r = s.step();
    max = Math.max(max, performance.now() - t0);
    assert.equal(pos.toFen(), fen);
    assert.equal(pos.hash, hash);
    assert.equal(pos.plyCount, 0);
    steps++;
    if (r.done) break;
  }
  assert.ok(steps > 3, `bo'laklar kam: ${steps}`);
  assert.ok(max < 150, `eng uzun step ${max.toFixed(0)} ms`);
});

test('Hard: vaqt limiti hurmat qilinadi (timeMs 200 -> ~200 ms), juda kichik limitda ham legal yurish beradi', () => {
  const t0 = performance.now();
  const pos = Position.fromFen(KIWIPETE);
  const m = bestMove(pos, NOBOOK, { rng: rng(1), timeMs: 200 });
  const dt = performance.now() - t0;
  assert.ok(dt < 800, `${dt.toFixed(0)} ms`);
  assert.ok(pos.legalMoves().some((x) => uci(x) === uci(m)));
  for (const ms of [0, 1, 5]) {
    const q = Position.fromFen(KIWIPETE);
    const mv = bestMove(q, NOBOOK, { rng: rng(1), timeMs: ms });
    assert.ok(q.legalMoves().some((x) => uci(x) === uci(mv)), `timeMs ${ms}`);
  }
});

test('Hard: yagona legal yurish bo\'lsa darhol uni beradi; yurish yo\'q bo\'lsa null', () => {
  const one = Position.fromFen('k7/8/8/8/8/8/6q1/7K w - - 0 1');        // yagona legal yurish: Kxg2
  assert.equal(one.legalMoves().length, 1);
  const s = createSearch(one, NOBOOK, { rng: () => 0, timeMs: Infinity, maxDepth: 6 });
  const r = s.step();
  assert.equal(r.done, true);
  assert.equal(uci(r.move), 'h1g2');
  assert.equal(r.depth, 1, 'yagona yurishda chuqur qidirilmaydi');
  assert.equal(bestMove(Position.fromFen('R5k1/5ppp/8/8/8/8/8/4K3 b - - 0 1'), 'hard'), null);
});

test('Hard: tasodifiy o\'yinlarda faqat legal yurish (kitob + qidiruv), pozitsiya o\'zgarmaydi', () => {
  const r = rng(77);
  for (let g = 0; g < 2; g++) {
    const pos = Position.fromFen();
    for (let ply = 0; ply < 24; ply++) {
      const legal = pos.legalMoves();
      if (!legal.length || pos.status().over) break;
      const fen = pos.toFen();
      const m = bestMove(pos, 'hard', { rng: r, timeMs: 40, maxDepth: 3 });
      assert.equal(pos.toFen(), fen);
      assert.ok(legal.some((x) => uci(x) === uci(m)), `${uci(m)} @ ${fen}`);
      pos.makeMove(r() < 0.5 ? m : legal[Math.floor(r() * legal.length)]);
    }
  }
});
