// AI qidiruvi. Sof JS.
//   Easy:   oddiy minimax (alpha-beta yo'q), material bahosi
//   Normal: alpha-beta + urishlar tartibi + quiescence, material + PST
//   Hard:   iterative deepening + vaqt limiti + transposition table + killer/history tartibi + quiescence (delta kesish),
//           to'liq baho (piyoda tuzilishi va h.k.) + debyut kitobi
//
// Ikki API (CLAUDE.md, qoida 3 — Web Worker yo'q):
//   bestMove(pos, level, opts)      — sinxron, tugaguncha hisoblaydi (testlar va scripts/selfplay.mjs uchun)
//   createSearch(pos, level, opts)  — .step() har chaqiruvda ~sliceMs ishlaydi va { done, move?, progress } qaytaradi;
//                                     UI orasida brauzerga navbat beradi.
// Ikkalasi bitta kod yo'li: bestMove = createSearch + cheksiz bo'lak. Tasodif faqat YAKUNIY tanlovda va kitobda (opts.rng),
// shuning uchun bir xil rng bilan ikkalasi ham aynan bir xil yurishni beradi (Hard da vaqt limiti bo'lmasa, ya'ni opts.timeMs = Infinity).
//
// `pos` joyida o'zgartiriladi, lekin har step() oxirida va tugaganda aynan avvalgi holatda qoladi
// (UI ning o'sha payt pozitsiyani o'qishi xavfsiz).
//
// Tuzilma: har ply uchun tugun holati (Searcher.stack[ply]) va 4 ta primitiv: begin / next / apply / end.
// Rekursiv `negamax` va bo'lakli qidiruvning aniq stek sikli AYNAN SHU primitivlardan foydalanadi (mantiq bitta).
import { isAttacked } from '../engine/board.js';
import { generatePseudo, moveFrom, moveTo, movePromo, moveFlags, F_CAPTURE, F_EP } from '../engine/movegen.js';
import { evaluate, VALUE } from './eval.js';
import { levelConfig } from './levels.js';
import { TransTable, TT_EXACT, TT_LOWER, TT_UPPER } from './tt.js';
import { bookMove } from './book.js';

export const MATE = 30000;
const MATE_BOUND = MATE - 1000;      // shundan katta ball — mot (ply bo'yicha tuzatiladi)
const INF = 1000000;
const NO_VALUE = 0x7fffffff;         // begin(): "tugun davom etadi" belgisi
const QS_MAX_DEPTH = 8;              // quiescence da urish zanjiri chegarasi
const DELTA = 200;                   // quiescence delta kesish zaxirasi (cp)

/** Yurish tartibi bahosi: MVV-LVA (qimmat donani arzon dona bilan urish oldin) + promotion. */
function orderScore(pos, m) {
  const flags = moveFlags(m);
  let s = 0;
  if (flags & F_CAPTURE) {
    const victim = flags & F_EP ? VALUE[1] : VALUE[pos.board[moveTo(m)] & 7];
    s = victim * 10 - (pos.board[moveFrom(m)] & 7);
  }
  const promo = movePromo(m);
  if (promo) s += VALUE[promo] * 10;
  return s;
}

class Searcher {
  constructor(pos, cfg) {
    this.pos = pos;
    this.cfg = cfg;
    this.nodes = 0;
    this.stack = [];                                     // har ply uchun tugun holati (qayta ishlatiladi — GC yo'q)
    this.tt = cfg.tt ? new TransTable(cfg.ttBits || 16) : null;
    this.killers = cfg.killers ? new Int32Array(256) : null;
    this.history = cfg.killers ? new Int32Array(128 * 128) : null;
  }

  node(ply) {
    return this.stack[ply] || (this.stack[ply] = {
      ply, moves: [], scores: [], idx: 0, legal: 0, best: -INF, bestMove: 0,
      alpha: 0, beta: 0, alpha0: 0, depth: 0, mover: 0, cur: -1, ttMove: 0,
    });
  }

  /** `n` tuguni uchun psevdo-legal yurishlar; tartiblash kerak bo'lsa `scores` to'ldiriladi. */
  fill(n, capturesOnly) {
    const pos = this.pos;
    const moves = n.moves;
    const scores = n.scores;
    moves.length = 0;
    generatePseudo(pos, moves);
    if (capturesOnly) {
      let k = 0;
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        if (moveFlags(m) & F_CAPTURE || movePromo(m)) moves[k++] = m;
      }
      moves.length = k;
    }
    if (capturesOnly || this.cfg.ordering) {
      scores.length = moves.length;
      const ks = capturesOnly ? null : this.killers;
      const kb = n.ply * 2;
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        let s = orderScore(pos, m);
        if (m === n.ttMove) s = 10000000;
        else if (ks) {
          if (s > 0) s += 100000;                          // urishlar: killer dan oldin
          else if (m === ks[kb]) s = 90000;
          else if (m === ks[kb + 1]) s = 89000;
          else s = this.history[(m & 127) * 128 + ((m >> 7) & 127)];
        }
        scores[i] = s;
      }
    }
  }

  /** Tartiblangan ro'yxatdan i-chi eng yaxshi yurishni i-o'ringa chiqaradi (tanlash saralashi, kesilgan tugunlarda arzon). */
  pick(moves, scores, i) {
    let bi = i;
    let bs = scores[i];
    for (let j = i + 1; j < moves.length; j++) if (scores[j] > bs) { bs = scores[j]; bi = j; }
    if (bi !== i) {
      const tm = moves[i]; moves[i] = moves[bi]; moves[bi] = tm;
      scores[bi] = scores[i]; scores[i] = bs;
    }
    return moves[i];
  }

  /**
   * Tugunga kirish. Qiymat darhol ma'lum bo'lsa (durang, bargi, transposition table) — shu qiymat; aks holda NO_VALUE
   * va `stack[ply]` tayyor (yurishlar generatsiya qilingan).
   */
  begin(ply, depth, alpha, beta) {
    this.nodes++;
    const pos = this.pos;
    const cfg = this.cfg;
    if (cfg.drawDetect && (pos.halfmove >= 100 || pos.repetitionCount() >= 2)) return 0;
    if (depth <= 0) return cfg.qs ? this.quiesce(alpha, beta, ply, 0) : evaluate(pos, cfg.eval);

    const n = this.node(ply);
    n.depth = depth; n.alpha = alpha; n.beta = beta; n.alpha0 = alpha; n.ttMove = 0;
    const tt = this.tt;
    if (tt) {
      const i = tt.find(pos._hash[0], pos._hash[1]);
      if (i >= 0) {
        n.ttMove = tt.move[i];
        if (tt.depth[i] >= depth) {
          let sc = tt.score[i];
          if (sc > MATE_BOUND) sc -= ply; else if (sc < -MATE_BOUND) sc += ply;
          const f = tt.flag[i];
          if (f === TT_EXACT || (f === TT_LOWER && sc >= beta) || (f === TT_UPPER && sc <= alpha)) return sc;
        }
      }
    }
    this.fill(n, false);
    n.idx = 0; n.legal = 0; n.best = -INF; n.bestMove = 0; n.mover = pos.side; n.cur = -1;
    return NO_VALUE;
  }

  /** Keyingi (psevdo-legal) yurish yoki 0. */
  next(n) {
    if (n.idx >= n.moves.length) return 0;
    return this.cfg.ordering ? this.pick(n.moves, n.scores, n.idx++) : n.moves[n.idx++];
  }

  /** `m` yurishi bahosi `score` (tugun nuqtai nazaridan). true — beta kesish (qolgan yurishlar kerak emas). */
  apply(n, m, score) {
    if (score <= n.best) return false;
    n.best = score;
    n.bestMove = m;
    if (!this.cfg.alphaBeta) return false;
    if (score > n.alpha) n.alpha = score;
    if (n.alpha < n.beta) return false;
    if (this.killers && !(moveFlags(m) & F_CAPTURE) && !movePromo(m)) {      // tinch yurish kesish berdi: killer + history
      const kb = n.ply * 2;
      if (this.killers[kb] !== m) { this.killers[kb + 1] = this.killers[kb]; this.killers[kb] = m; }
      const hi = (m & 127) * 128 + ((m >> 7) & 127);
      const v = this.history[hi] + n.depth * n.depth;
      this.history[hi] = v > 80000 ? 80000 : v;
    }
    return true;
  }

  /** Tugun tugadi: qiymat (mot/pat ham), jadvalga yozish. */
  end(n) {
    const pos = this.pos;
    if (!n.legal) return pos.inCheck() ? -(MATE - n.ply) : 0;   // mot (yaqinroq yaxshiroq) yoki pat
    const tt = this.tt;
    if (tt) {
      const b = n.best;
      const flag = b <= n.alpha0 ? TT_UPPER : b >= n.beta ? TT_LOWER : TT_EXACT;
      let sc = b;
      if (sc > MATE_BOUND) sc += n.ply; else if (sc < -MATE_BOUND) sc -= n.ply;
      tt.store(pos._hash[0], pos._hash[1], n.depth, flag, sc, flag === TT_UPPER ? 0 : n.bestMove);
    }
    return n.best;
  }

  /** Rekursiv negamax (bo'linmas pastki daraxtlar uchun). */
  negamax(depth, alpha, beta, ply) {
    const v = this.begin(ply, depth, alpha, beta);
    if (v !== NO_VALUE) return v;
    const pos = this.pos;
    const n = this.stack[ply];
    for (;;) {
      const m = this.next(n);
      if (!m) break;
      pos._make(m);
      if (isAttacked(pos.board, pos.kingSq[n.mover >> 3], pos.side)) { pos._unmake(); continue; }
      n.legal++;
      const score = -this.negamax(depth - 1, -n.beta, -n.alpha, ply + 1);
      pos._unmake();
      if (this.apply(n, m, score)) break;
    }
    return this.end(n);
  }

  /** Faqat urishlar/promotionlar: "tinch" pozitsiyagacha. Shoh ostida ham tinch baho beriladi (oddiylashtirish). */
  quiesce(alpha, beta, ply, qd) {
    this.nodes++;
    const pos = this.pos;
    const stand = evaluate(pos, this.cfg.eval);
    if (qd >= QS_MAX_DEPTH || stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    const n = this.node(ply);
    n.ttMove = 0;
    this.fill(n, true);
    const delta = this.cfg.tt;                       // delta kesish faqat Hard da
    const mover = pos.side;
    for (let i = 0; i < n.moves.length; i++) {
      const m = this.pick(n.moves, n.scores, i);
      if (delta && !movePromo(m)) {
        const victim = moveFlags(m) & F_EP ? VALUE[1] : VALUE[pos.board[moveTo(m)] & 7];
        if (stand + victim + DELTA <= alpha) continue;
      }
      pos._make(m);
      if (isAttacked(pos.board, pos.kingSq[mover >> 3], pos.side)) { pos._unmake(); continue; }
      const score = -this.quiesce(-beta, -alpha, ply + 1, qd + 1);
      pos._unmake();
      if (score >= beta) return score;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }
}

/**
 * Ildiz yurishlari orasidan yakuniy tanlov (yagona tasodif manbai):
 *  1. mot topilgan bo'lsa — doim o'ynaladi (Easy ham "1 yurishlik motni ko'radi");
 *  2. `blunderRate` ehtimol bilan eng yaxshi `topN` tadan tasodifiy biri ("xato");
 *  3. aks holda eng yaxshi yurish; `tieMargin` ichidagilar orasidan tasodifiy (o'yin xilma-xil bo'lsin).
 * `scored` — ball bo'yicha kamayish tartibida (teng ballarda ildiz tartibi saqlanadi).
 */
export function chooseMove(scored, cfg, rng) {
  const best = scored[0];
  if (best.score >= MATE - 100) return best;
  if (cfg.blunderRate > 0 && scored.length > 1 && rng() < cfg.blunderRate) {
    const pool = scored.filter((s) => s.exact && s.score > best.score - cfg.blunderMargin).slice(0, cfg.topN);
    return pool[Math.floor(rng() * pool.length)];
  }
  const ties = scored.filter((s) => s.exact && s.score >= best.score - cfg.tieMargin);
  return ties[Math.floor(rng() * ties.length)];
}

/**
 * Bo'lakli qidiruv. `opts`: `rng` (standart Math.random), `now` (standart performance.now), `sliceMs`, `splitPlies`,
 * `maxDepth` va `timeMs` (daraja sozlamasini almashtiradi; `timeMs: Infinity` — vaqtga bog'liq bo'lmagan deterministik qidiruv).
 * `step()` ~sliceMs davomida ishlaydi va `{ done:false, progress }` yoki
 * `{ done:true, move, score, nodes, depth, progress:1 }` (`move` — { from, to, promotion?, san, ... } yoki yurish yo'q bo'lsa null) qaytaradi.
 *
 * Rekursiya ichida to'xtab bo'lmaydi, shuning uchun daraxtning TEPA qatlami (ildiz + `split` ply) aniq stekda yuradi;
 * pastdagi pastki daraxtlar rekursiv va bir butun bajariladi. To'xtash faqat shunday pastki daraxtlar orasida:
 * bir bo'lak ~sliceMs + bitta pastki daraxt vaqti. To'xtaganda stekdagi yurishlar qaytariladi (pos asl holatda),
 * davom ettirilganda qayta bajariladi.
 *
 * Hard: iterative deepening 1..maxDepth; keyingi iteratsiya (taxminan 3x uzoqroq) vaqtga sig'masa boshlanmaydi,
 * limitga yetsa joriy iteratsiya tashlanib oxirgi tugallangan iteratsiya natijasi olinadi.
 */
export function createSearch(pos, level, opts = {}) {
  const cfg = levelConfig(level);
  const rng = opts.rng || Math.random;
  const now = opts.now || (() => performance.now());
  const sliceMs = opts.sliceMs ?? cfg.sliceMs;
  const maxDepth = opts.maxDepth ?? cfg.depth;
  const timeMs = opts.timeMs ?? cfg.timeMs ?? Infinity;
  const timed = cfg.iterative && Number.isFinite(timeMs);
  // alpha-beta da ildizda oyna: eng yaxshidan `window` cp dan ko'p yomon yurishlarning aniq balli kerak emas
  const window = Number.isFinite(cfg.blunderMargin) ? Math.max(cfg.blunderMargin, cfg.tieMargin) : cfg.tieMargin;

  let S = null;
  let rootMoves = null;
  const root = { idx: 0, cur: -1, curAlpha: 0 };
  let top = 0;                   // eng chuqur faol tugun ply i (0 = faqat ildiz)
  let iterDepth = 0;
  let split = 1;
  let suspended = false;
  let result = null;
  let best = -INF;
  let scored = [];
  let lastScored = null;
  let lastDepth = 0;
  let tStart = 0;
  let iterStart = 0;

  const splitFor = (d) => {
    const s = opts.splitPlies ?? (cfg.unitDepth !== undefined ? d - cfg.unitDepth : (cfg.splitPlies ?? 2));
    return Math.max(1, Math.min(s, d));
  };

  function startIteration(d) {
    iterDepth = d;
    split = splitFor(d);
    scored = [];
    best = -INF;
    root.idx = 0;
    root.cur = -1;
    top = 0;
    iterStart = now();
  }

  /** `v` — ply tugunining joriy yurishi bahosi (shu tugun nuqtai nazaridan). */
  function applyReturn(ply, v) {
    if (ply === 0) {
      scored.push({ m: root.cur, score: v, exact: !cfg.alphaBeta || v > root.curAlpha });
      root.cur = -1;
      if (v > best) best = v;
      return;
    }
    const n = S.stack[ply];
    const m = n.cur;
    n.cur = -1;
    if (S.apply(n, m, v)) n.idx = n.moves.length;        // beta kesish
  }

  /**
   * Ota (parentPly) yurishi bajarilgan; bola tugunini boshlaydi. Bola bo'linadigan qatlamda bo'lsa va darhol qiymat
   * bermasa — yangi frame (top++). Aks holda bola bir butun hisoblanadi va natija qo'llanadi.
   */
  function descend(parentPly, childDepth, cAlpha, cBeta) {
    let v;
    if (parentPly + 1 < split && childDepth > 0) {
      v = S.begin(parentPly + 1, childDepth, cAlpha, cBeta);
      if (v === NO_VALUE) { top = parentPly + 1; return false; }
    } else {
      v = S.negamax(childDepth, cAlpha, cBeta, parentPly + 1);
    }
    pos._unmake();
    applyReturn(parentPly, -v);
    return true;
  }

  function suspend() {
    for (let p = top; p >= 0; p--) {
      const cur = p === 0 ? root.cur : S.stack[p].cur;
      if (cur !== -1) pos._unmake();
    }
    suspended = true;
  }
  function resume() {
    for (let p = 0; p <= top; p++) {
      const cur = p === 0 ? root.cur : S.stack[p].cur;
      if (cur !== -1) pos._make(cur);
    }
    suspended = false;
  }

  function finish() {
    const sc = lastScored || scored;
    const sorted = sc.map((s, i) => ({ ...s, i })).sort((x, y) => y.score - x.score || x.i - y.i);
    const pick = chooseMove(sorted, cfg, rng);
    return (result = { done: true, move: pos._toPublic(pick.m, rootMoves), score: pick.score, nodes: S.nodes, depth: lastDepth || iterDepth, progress: 1 });
  }

  /** Iteratsiya tugadi: davom etamizmi? true — qidiruv tugadi. Davom etsa ildiz yurishlari yangi ballar bo'yicha tartiblanadi. */
  function completeIteration() {
    lastScored = scored;
    lastDepth = iterDepth;
    if (!cfg.iterative || iterDepth >= maxDepth || rootMoves.length === 1) return true;
    const top1 = scored.reduce((a, s) => Math.max(a, s.score), -INF);
    if (top1 >= MATE - 100) return true;                 // g'alaba moti topildi
    if (timed) {
      const t = now();
      if (t - tStart + (t - iterStart) * 3 > timeMs) return true;   // keyingi iteratsiya sig'maydi
    }
    const rank = new Map(scored.map((s) => [s.m, s.score]));
    rootMoves = rootMoves.map((m, i) => [m, i]).sort((a, b) => (rank.get(b[0]) ?? -INF) - (rank.get(a[0]) ?? -INF) || a[1] - b[1]).map((x) => x[0]);
    return false;
  }

  return {
    get nodes() { return S ? S.nodes : 0; },
    step() {
      if (result) return result;
      const t0 = now();
      if (!S) {
        if (cfg.book && pos.plyCount < (cfg.bookPlies || 12)) {
          const bm = bookMove(pos, rng);
          if (bm) return (result = { done: true, move: bm, score: 0, nodes: 0, depth: 0, progress: 1, book: true });
        }
        let legal = pos._legal();
        if (!legal.length) return (result = { done: true, move: null, score: 0, nodes: 0, progress: 1 });
        if (cfg.ordering) {
          const ks = legal.map((m) => orderScore(pos, m));
          const order = legal.map((_, i) => i).sort((x, y) => ks[y] - ks[x] || x - y);
          legal = order.map((i) => legal[i]);
        }
        rootMoves = legal;
        S = new Searcher(pos, cfg);
        tStart = t0;
        startIteration(cfg.iterative ? 1 : maxDepth);
      } else if (suspended) {
        resume();
      }

      for (;;) {
        let unit = false;
        if (top === 0) {
          if (root.idx >= rootMoves.length) {              // iteratsiya tugadi
            if (completeIteration()) return finish();
            startIteration(iterDepth + 1);
            continue;
          }
          const m = rootMoves[root.idx++];
          pos._make(m);
          root.cur = m;
          const alpha = cfg.alphaBeta && scored.length ? best - window : -INF;
          root.curAlpha = alpha;
          unit = descend(0, iterDepth - 1, -INF, -alpha);
        } else {
          const n = S.stack[top];
          const m = S.next(n);
          if (m === 0) {                                   // tugun tugadi
            const value = S.end(n);
            const parent = top - 1;
            top = parent;
            pos._unmake();                                 // ota-yurishni qaytaramiz
            applyReturn(parent, -value);
          } else {
            pos._make(m);
            if (isAttacked(pos.board, pos.kingSq[n.mover >> 3], pos.side)) { pos._unmake(); continue; }
            n.legal++;
            n.cur = m;
            unit = descend(top, n.depth - 1, -n.beta, -n.alpha);
          }
        }
        if (unit) {
          const t = now();
          const timeUp = timed && lastScored && t - tStart >= timeMs;
          if (timeUp || t - t0 >= sliceMs) {
            suspend();                                     // pos asl holatga qaytadi
            if (timeUp) return finish();                   // vaqt tugadi: oxirgi tugallangan iteratsiya natijasi
            const progress = Math.min(0.999, ((iterDepth - 1) + Math.max(0, root.idx - (top > 0 ? 1 : 0)) / rootMoves.length) / maxDepth);
            return { done: false, progress };
          }
        }
      }
    },
  };
}

/** Sinxron variant (testlar, selfplay): `createSearch` ni to'liq bajaradi. Yurish obyekti yoki null (yurish yo'q). */
export function bestMove(pos, level, opts = {}) {
  const s = createSearch(pos, level, { ...opts, sliceMs: Infinity });
  return s.step().move;
}
