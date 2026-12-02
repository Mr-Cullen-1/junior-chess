import test from 'node:test';
import assert from 'node:assert/strict';
import { Position } from '../src/engine/position.js';
import { evaluate } from '../src/ai/eval.js';
import { bestMove, createSearch, chooseMove, MATE } from '../src/ai/search.js';
import { LEVELS, levelConfig, thinkDelay } from '../src/ai/levels.js';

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

/** FEN ni ranglar bo'yicha ko'zguda aylantiradi (oq <-> qora, qatorlar teskari). */
function mirrorFen(fen) {
  const [board, turn, castling, ep, half, full] = fen.split(' ');
  const swap = (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
  const b = board.split('/').reverse().map((r) => [...r].map((c) => (/[a-zA-Z]/.test(c) ? swap(c) : c)).join('')).join('/');
  const cs = castling === '-' ? '-' : [...castling].map(swap).sort((x, y) => 'KQkq'.indexOf(x) - 'KQkq'.indexOf(y)).join('');
  const e = ep === '-' ? '-' : ep[0] + (9 - Number(ep[1]));
  return `${b} ${turn === 'w' ? 'b' : 'w'} ${cs} ${e} ${half} ${full}`;
}

const KIWIPETE = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';

// ---------- baho ----------

test('baho: boshlang\'ich pozitsiya ikkala rejimda 0 (simmetriya)', () => {
  const pos = Position.fromFen();
  assert.equal(evaluate(pos, 'material'), 0);
  assert.equal(evaluate(pos, 'pst'), 0);
});

test('baho: material farqi — navbatdagi tomon nuqtai nazaridan; ranglar ko\'zgusida teng', () => {
  const w = Position.fromFen('4k3/8/8/8/8/8/8/3QK3 w - - 0 1');
  const b = Position.fromFen('4k3/8/8/8/8/8/8/3QK3 b - - 0 1');
  assert.equal(evaluate(w, 'material'), 900);
  assert.equal(evaluate(b, 'material'), -900);
  for (const fen of [KIWIPETE, 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', '8/5pk1/8/8/3P4/8/5PK1/8 w - - 0 1']) {
    for (const mode of ['material', 'pst']) {
      assert.equal(evaluate(Position.fromFen(fen), mode), evaluate(Position.fromFen(mirrorFen(fen)), mode), `${mode} ${fen}`);
    }
  }
});

test('baho (pst): markazdagi ot chetdagidan yaxshi; o\'yin oxirida qirol markazga intiladi', () => {
  const center = Position.fromFen('4k3/8/8/8/3N4/8/8/4K3 w - - 0 1');
  const rim = Position.fromFen('4k3/8/8/8/8/8/8/N3K3 w - - 0 1');
  assert.ok(evaluate(center, 'pst') > evaluate(rim, 'pst'));
  const kCenter = Position.fromFen('8/8/8/3k4/8/8/8/K7 b - - 0 1');
  const kCorner = Position.fromFen('7k/8/8/8/8/8/8/K7 b - - 0 1');
  assert.ok(evaluate(kCenter, 'pst') > evaluate(kCorner, 'pst'));
});

// ---------- qidiruv: to'g'rilik ----------

test('AI faqat legal yurish beradi (tasodifiy o\'yinlar, ikkala daraja) va pozitsiyani o\'zgartirmaydi', () => {
  for (const level of ['easy', 'normal']) {
    const r = rng(level === 'easy' ? 11 : 12);
    for (let g = 0; g < 4; g++) {
      const pos = Position.fromFen();
      for (let ply = 0; ply < 40; ply++) {
        const legal = pos.legalMoves();
        if (!legal.length || pos.status().over) break;
        const fen = pos.toFen();
        const hash = pos.hash;
        const m = bestMove(pos, level, { rng: r });
        assert.equal(pos.toFen(), fen, 'pozitsiya o\'zgargan');
        assert.equal(pos.hash, hash);
        assert.ok(legal.some((x) => uci(x) === uci(m)), `${level}: noqonuniy ${uci(m)} @ ${fen}`);
        pos.makeMove(r() < 0.5 ? m : legal[Math.floor(r() * legal.length)]);
      }
    }
  }
});

test('yurish yo\'q (mot/pat) — move null, done true', () => {
  const mate = Position.fromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');   // qora pat? (Qf7, Kg6) — yurish yo'q
  const s = createSearch(mate, 'normal').step();
  assert.equal(s.done, true);
  assert.equal(s.move, null);
  assert.equal(bestMove(Position.fromFen('R5k1/5ppp/8/8/8/8/8/4K3 b - - 0 1'), 'easy'), null);
});

const MATES_IN_1 = [
  ['6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', 'a1a8'],            // orqa qator moti
  ['k7/8/1K6/8/8/8/8/7R w - - 0 1', 'h1h8'],               // rux bilan mot
  ['6k1/8/6K1/8/8/8/8/R7 w - - 0 1', 'a1a8'],              // zina: Ra8#
  ['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', 'h5f7'],   // Qxf7#
];
for (const level of ['easy', 'normal']) {
  test(`${level}: 1 yurishlik motni doim topadi (hatto "xato" tasodifi chaqirilsa ham)`, () => {
    for (const [fen, expected] of MATES_IN_1) {
      for (const f of [() => 0, () => 0.999, rng(5), rng(6)]) {
        const m = bestMove(Position.fromFen(fen), level, { rng: f });
        assert.equal(uci(m), expected, `${fen}`);
      }
    }
  });
}

test('Normal: himoyasiz donani oladi, 2 yurishlik tuzoqqa tushmaydi', () => {
  const free = Position.fromFen('4k3/8/8/8/3r4/8/8/3QK3 w - - 0 1');
  assert.equal(uci(bestMove(free, 'normal', { rng: () => 0.99 })), 'd1d4');
  // oq farzini d1 da, qora piyodasi bilan urish tahdidi: farzin e2 ga borib qolmasin — himoyalangan qora ot f4 ni urish tuzoq
  const trap = Position.fromFen('4k3/8/8/4p3/5n2/8/8/3QK3 w - - 0 1');
  const m = bestMove(trap, 'normal', { rng: () => 0.99 });
  assert.notEqual(uci(m), 'd1f3', 'farzinni ot hujumiga tashlamasligi kerak');
});

// ---------- bestMove == createSearch; bo'laklash ----------

test('bestMove va createSearch bir xil rng bilan bir xil yurish beradi (ikkala daraja, bir nechta pozitsiya)', () => {
  const fens = [undefined, KIWIPETE, 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', '8/5pk1/8/8/3P4/8/5PK1/8 w - - 0 1'];
  for (const level of ['easy', 'normal']) {
    for (const fen of fens) {
      for (const seed of [1, 2, 3]) {
        const a = bestMove(Position.fromFen(fen), level, { rng: rng(seed) });
        const s = createSearch(Position.fromFen(fen), level, { rng: rng(seed), sliceMs: 0 });
        let r;
        let steps = 0;
        while (!(r = s.step()).done) steps++;
        assert.equal(uci(r.move), uci(a), `${level} seed ${seed} ${fen}`);
        assert.ok(steps > 0);
      }
    }
  }
});

test('step(): sliceMs 0 da har chaqiruv bitta pastki daraxt; progress kamaymaydi; har step oxirida pozitsiya asl holatda; tugagach natija o\'zgarmaydi', () => {
  const pos = Position.fromFen();
  const s = createSearch(pos, 'easy', { rng: rng(1), sliceMs: 0 });
  let last = 0;
  let steps = 0;
  let r;
  while (!(r = s.step()).done) {
    assert.ok(r.progress >= last && r.progress < 1);
    last = r.progress;
    steps++;
    assert.equal(pos.toFen(), Position.fromFen().toFen(), 'har step oxirida pozitsiya asl holatda bo\'lishi kerak');
    assert.equal(pos.plyCount, 0, 'yurishlar tarixi toza bo\'lishi kerak');
  }
  assert.ok(steps > 20, `bo'laklar kam: ${steps}`);      // 20 ta ildiz yurishidan ko'p: bola qatlam ham bo'linadi
  assert.equal(r.progress, 1);
  assert.equal(s.step(), r);
});

test('splitPlies va sliceMs natijaga ta\'sir qilmaydi (bo\'laklash faqat vaqtni taqsimlaydi)', () => {
  for (const level of ['easy', 'normal']) {
    for (const fen of [undefined, KIWIPETE]) {
      const ref = uci(bestMove(Position.fromFen(fen), level, { rng: rng(9), splitPlies: 1 }));
      for (const split of [2, 3]) {
        for (const sliceMs of [0, 25]) {
          const s = createSearch(Position.fromFen(fen), level, { rng: rng(9), splitPlies: split, sliceMs });
          let r;
          while (!(r = s.step()).done);
          assert.equal(uci(r.move), ref, `${level} split ${split} slice ${sliceMs}`);
        }
      }
    }
  }
});

test('step() bo\'laklari qisqa: Normal, har xil pozitsiyalarda eng uzun step < 150 ms (yuklangan CPU da ham; haqiqiy olchov: selfplay.mjs)', () => {
  const lens = [];
  for (const fen of [undefined, KIWIPETE, 'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/R3KB1R w KQ - 0 8']) {
    const s = createSearch(Position.fromFen(fen), 'normal', { rng: rng(1) });
    for (;;) {
      const t0 = performance.now();
      const r = s.step();
      lens.push(performance.now() - t0);
      if (r.done) break;
    }
  }
  const max = Math.max(...lens);
  assert.ok(max < 150, `eng uzun step ${max.toFixed(0)} ms`);
});

// ---------- "xato" mexanizmi ----------

test('Easy ba\'zan (~25%) eng yaxshi yurishni o\'ynamaydi; Normal deyarli doim o\'ynaydi', () => {
  const fen = '4k3/8/8/8/3r4/8/8/3QK3 w - - 0 1';   // yagona aniq yaxshi yurish: Qxd4
  const run = (level, n) => {
    let worse = 0;
    for (let i = 0; i < n; i++) if (uci(bestMove(Position.fromFen(fen), level, { rng: rng(1000 + i) })) !== 'd1d4') worse++;
    return worse / n;
  };
  const easy = run('easy', 400);
  const normal = run('normal', 400);
  assert.ok(easy > 0.08 && easy < 0.35, `Easy xato ulushi ${easy}`);
  assert.ok(normal < 0.12, `Normal xato ulushi ${normal}`);
  assert.ok(easy > normal);
});

test('chooseMove: mot bor — doim shu; xato mexanizmi topN dan oshmaydi; ties orasidan tanlaydi', () => {
  const cfg = { blunderRate: 1, topN: 2, blunderMargin: Infinity, tieMargin: 0 };
  const mate = [{ m: 1, score: MATE - 1, exact: true }, { m: 2, score: 0, exact: true }];
  assert.equal(chooseMove(mate, cfg, () => 0).m, 1);
  const quiet = [10, 9, 8, 7].map((score, i) => ({ m: i, score, exact: true }));
  for (const v of [0, 0.4, 0.99]) assert.ok(chooseMove(quiet, cfg, () => v).m <= 1);
  const ties = [{ m: 1, score: 5, exact: true }, { m: 2, score: 5, exact: true }, { m: 3, score: 1, exact: true }];
  const seen = new Set([0, 0.99].map((v) => chooseMove(ties, { blunderRate: 0, topN: 3, blunderMargin: 30, tieMargin: 0 }, () => v).m));
  assert.deepEqual([...seen].sort(), [1, 2]);
  // aniq bo'lmagan (fail-low chegarasi) yurish hech qachon tanlanmaydi
  const bound = [{ m: 1, score: 50, exact: true }, { m: 2, score: 49, exact: false }];
  for (const v of [0, 0.5, 0.99]) assert.equal(chooseMove(bound, { blunderRate: 1, topN: 3, blunderMargin: 30, tieMargin: 10 }, () => v).m, 1);
});

// ---------- sozlamalar ----------

test('levels: Easy oddiy minimax (alpha-beta yo\'q), Normal alpha-beta + qs; thinkDelay oraliqda; noma\'lum daraja Error', () => {
  assert.equal(LEVELS.easy.alphaBeta, false);
  assert.equal(LEVELS.easy.depth, 2);
  assert.equal(LEVELS.normal.alphaBeta, true);
  assert.equal(LEVELS.normal.qs, true);
  assert.equal(LEVELS.normal.depth, 3);
  for (const id of ['easy', 'normal']) {
    const [lo, hi] = LEVELS[id].delay;
    for (const v of [0, 0.5, 0.999]) {
      const d = thinkDelay(id, () => v);
      assert.ok(d >= lo && d <= hi);
    }
  }
  assert.throws(() => levelConfig('legend'));
});
