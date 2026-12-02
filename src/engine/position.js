// Position — shaxmat holati va tashqi API (CLAUDE.md dagi "Engine API shartnomasi").
// Tashqi ko'rinish algebraik kataklar ('e2'); ichki ko'rinish 0x88 (tashqariga chiqmaydi).
//
// 1-bosqich: FEN, legalMoves, makeMove/unmakeMove, inCheck, perft.
// 2-bosqich: status() (mot/pat/yetarsiz material/50 yurish/3 marta takror, Zobrist), san, hasMatingMaterial().
import {
  PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK,
  CASTLE_WK, CASTLE_WQ, CASTLE_BK, CASTLE_BQ, CASTLE_MASK, START_FEN,
  sqToAlg, algToSq, pieceFromChar, pieceToChar, typeToChar, isAttacked,
} from './board.js';
import {
  generatePseudo, moveFrom, moveTo, movePromo, moveFlags,
  F_CAPTURE, F_EP, F_DOUBLE, F_CASTLE_K, F_CASTLE_Q,
} from './movegen.js';
import {
  PIECE_LO, PIECE_HI, CASTLE_LO, CASTLE_HI, EP_LO, EP_HI, SIDE_LO, SIDE_HI, pieceIndex,
} from './zobrist.js';

export { START_FEN };

const PROMO_CHAR = { 2: 'n', 3: 'b', 4: 'r', 5: 'q' };
const PROMO_CODE = { n: 2, b: 3, r: 4, q: 5 };
const UCI_RE = /^[a-h][1-8][a-h][1-8][nbrq]?$/;
const BLOCK = 8; // _hist bir yurish uchun nechta son saqlaydi

export class Position {
  constructor() {
    this.board = new Int8Array(128);
    this.side = WHITE;        // 0 = oq yuradi, 8 = qora yuradi
    this.castling = 0;        // CASTLE_* bitlari
    this.epSq = -1;           // en passant nishon katagi (0x88) yoki -1
    this.halfmove = 0;        // 50 yurish hisoblagichi (yarim yurishlarda)
    this.fullmove = 1;
    this.kingSq = [-1, -1];   // [oq, qora]
    // Zobrist xesh (64 bit = [lo, hi]) va yurish tarixi Int32Array da: oddiy JS massivida 32 bitli sonlar
    // "boxed" bo'lib, make/unmake 2.5× sekinlashadi (o'lchangan).
    this._hash = new Int32Array(2);
    this._stack = new Int32Array(BLOCK * 128); // bloklar: [m, captured, castling, epSq, halfmove, piece, hashLo, hashHi]
    this._sp = 0;                              // stack ko'rsatkichi (son birligida)
    this._pool = [];                           // perft uchun har chuqurlik uchun yurishlar buferi
  }

  // ---------- FEN ----------

  /** FEN berilmasa boshlang'ich pozitsiya. Noto'g'ri FEN da Error tashlaydi. */
  static fromFen(fen = START_FEN) {
    const parts = String(fen).trim().split(/\s+/);
    if (parts.length < 4) throw new Error('FEN: kamida 4 maydon kerak');
    const pos = new Position();
    const b = pos.board;

    const rows = parts[0].split('/');
    if (rows.length !== 8) throw new Error('FEN: 8 qator kerak');
    const kings = [0, 0];
    for (let r = 0; r < 8; r++) {
      const rank = 7 - r;
      let file = 0;
      for (const ch of rows[r]) {
        if (ch >= '1' && ch <= '8') { file += ch.charCodeAt(0) - 48; continue; }
        const piece = pieceFromChar(ch);
        if (!piece) throw new Error(`FEN: noto'g'ri belgi '${ch}'`);
        if (file > 7) throw new Error('FEN: qator juda uzun');
        if ((piece & 7) === PAWN && (rank === 0 || rank === 7)) throw new Error('FEN: piyoda 1/8-qatorda');
        const sq = rank * 16 + file;
        b[sq] = piece;
        if ((piece & 7) === KING) { pos.kingSq[piece >> 3] = sq; kings[piece >> 3]++; }
        file++;
      }
      if (file !== 8) throw new Error('FEN: qator 8 katak emas');
    }
    if (kings[0] !== 1 || kings[1] !== 1) throw new Error('FEN: har rangda aynan bitta qirol bo\'lishi kerak');

    if (parts[1] === 'w') pos.side = WHITE;
    else if (parts[1] === 'b') pos.side = BLACK;
    else throw new Error('FEN: navbat w yoki b bo\'lishi kerak');

    // Rokirovka: faqat qirol va rux o'z joyida bo'lsa huquq saqlanadi
    let cr = 0;
    if (parts[2] !== '-') {
      for (const ch of parts[2]) {
        const bit = { K: CASTLE_WK, Q: CASTLE_WQ, k: CASTLE_BK, q: CASTLE_BQ }[ch];
        if (!bit) throw new Error(`FEN: rokirovka belgisi noto'g'ri '${ch}'`);
        cr |= bit;
      }
    }
    if (b[0x04] !== KING) cr &= ~(CASTLE_WK | CASTLE_WQ);
    if (b[0x74] !== (BLACK | KING)) cr &= ~(CASTLE_BK | CASTLE_BQ);
    if (b[0x07] !== ROOK) cr &= ~CASTLE_WK;
    if (b[0x00] !== ROOK) cr &= ~CASTLE_WQ;
    if (b[0x77] !== (BLACK | ROOK)) cr &= ~CASTLE_BK;
    if (b[0x70] !== (BLACK | ROOK)) cr &= ~CASTLE_BQ;
    pos.castling = cr;

    // En passant: faqat to'g'ri qatorda va orqasida piyoda turgan bo'lsa
    if (parts[3] !== '-') {
      const ep = algToSq(parts[3]);
      if (ep < 0) throw new Error('FEN: en passant katagi noto\'g\'ri');
      const white = pos.side === WHITE;
      const okRank = (ep >> 4) === (white ? 5 : 2);
      const pawnSq = ep + (white ? -16 : 16);
      const pawn = (white ? BLACK : WHITE) | PAWN;
      if (okRank && !b[ep] && b[pawnSq] === pawn) pos.epSq = ep;
    }

    const half = parts[4] === undefined ? 0 : Number(parts[4]);
    const full = parts[5] === undefined ? 1 : Number(parts[5]);
    if (!Number.isInteger(half) || half < 0) throw new Error('FEN: yarim yurish hisoblagichi noto\'g\'ri');
    if (!Number.isInteger(full) || full < 1) throw new Error('FEN: yurish raqami noto\'g\'ri');
    pos.halfmove = half;
    pos.fullmove = full;

    // Navbati bo'lmagan tomonning qiroli shoh ostida bo'lishi mumkin emas
    if (isAttacked(b, pos.kingSq[(pos.side ^ BLACK) >> 3], pos.side)) {
      throw new Error('FEN: qirol shoh ostida, navbat noto\'g\'ri');
    }
    pos._computeHash();
    return pos;
  }

  toFen() {
    const b = this.board;
    const rows = [];
    for (let rank = 7; rank >= 0; rank--) {
      let row = '';
      let empty = 0;
      for (let file = 0; file < 8; file++) {
        const p = b[rank * 16 + file];
        if (!p) { empty++; continue; }
        if (empty) { row += empty; empty = 0; }
        row += pieceToChar(p);
      }
      if (empty) row += empty;
      rows.push(row);
    }
    const cr = this.castling;
    const castling = (cr & CASTLE_WK ? 'K' : '') + (cr & CASTLE_WQ ? 'Q' : '')
      + (cr & CASTLE_BK ? 'k' : '') + (cr & CASTLE_BQ ? 'q' : '') || '-';
    const ep = this.epSq >= 0 ? sqToAlg(this.epSq) : '-';
    return `${rows.join('/')} ${this.turn} ${castling} ${ep} ${this.halfmove} ${this.fullmove}`;
  }

  // ---------- Holat ----------

  /** 'w' | 'b' */
  get turn() {
    return this.side === WHITE ? 'w' : 'b';
  }

  /** Katakdagi dona: `{ color:'w'|'b', type:'p'|'n'|'b'|'r'|'q'|'k' }` yoki null. */
  pieceAt(square) {
    const sq = algToSq(square);
    if (sq < 0) return null;
    const p = this.board[sq];
    return p ? { color: p & BLACK ? 'b' : 'w', type: typeToChar(p) } : null;
  }

  /** Navbatdagi tomonning qiroli shoh ostidami. */
  inCheck() {
    return isAttacked(this.board, this.kingSq[this.side >> 3], this.side ^ BLACK);
  }

  /** Bajarilgan yarim yurishlar soni (tarix uzunligi). */
  get plyCount() {
    return this._sp / BLOCK;
  }

  /** Pozitsiya xeshi (16 belgili hex). Teng pozitsiyalar (rokirovka huquqi, urish mumkin bo'lgan en passant ham) teng xesh beradi. */
  get hash() {
    return (this._hash[1] >>> 0).toString(16).padStart(8, '0') + (this._hash[0] >>> 0).toString(16).padStart(8, '0');
  }

  // ---------- Xesh ----------

  /**
   * En passant xeshga faqat navbatdagi tomonning piyodasi uni haqiqatan ura olsa kiradi (FIDE: takrorlanish
   * "bir xil yurishlar imkoniyati"). Pin tufayli noqonuniy bo'lgan ep urish bu yerda e'tiborga olinmaydi —
   * juda kam uchraydigan holat, takrorlanishni 1 pozitsiyaga kechiktirishi mumkin.
   */
  _epHashFile() {
    const ep = this.epSq;
    if (ep < 0) return -1;
    const b = this.board;
    const pawn = this.side | PAWN;
    const a = this.side === WHITE ? ep - 15 : ep + 15;
    const c = this.side === WHITE ? ep - 17 : ep + 17;
    if ((!(a & 0x88) && b[a] === pawn) || (!(c & 0x88) && b[c] === pawn)) return ep & 7;
    return -1;
  }

  _computeHash() {
    let lo = 0;
    let hi = 0;
    const b = this.board;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      if (b[sq]) { const i = pieceIndex(b[sq], sq); lo ^= PIECE_LO[i]; hi ^= PIECE_HI[i]; }
    }
    lo ^= CASTLE_LO[this.castling]; hi ^= CASTLE_HI[this.castling];
    if (this.side === BLACK) { lo ^= SIDE_LO; hi ^= SIDE_HI; }
    const ef = this._epHashFile();
    if (ef >= 0) { lo ^= EP_LO[ef]; hi ^= EP_HI[ef]; }
    this._hash[0] = lo;
    this._hash[1] = hi;
  }

  // ---------- Yurishlar ----------

  /** Navbatdagi tomonning legal yurishlari (ichki int ko'rinishida). */
  _legal() {
    const pseudo = generatePseudo(this, []);
    const legal = [];
    const mover = this.side;
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      this._make(m);
      if (!isAttacked(this.board, this.kingSq[mover >> 3], this.side)) legal.push(m);
      this._unmake();
    }
    return legal;
  }

  /** Kamida bitta legal yurish bormi (erta chiqish bilan). */
  _hasLegal() {
    const pseudo = generatePseudo(this, []);
    const mover = this.side;
    for (let i = 0; i < pseudo.length; i++) {
      this._make(pseudo[i]);
      const ok = !isAttacked(this.board, this.kingSq[mover >> 3], this.side);
      this._unmake();
      if (ok) return true;
    }
    return false;
  }

  /**
   * SAN: Nf3, exd5, O-O, e8=Q+, Qh4#. Noaniqlik faqat LEGAL yurishlar orasida hal qilinadi (pin bo'lgan dona hisobga olinmaydi).
   * `legal` — joriy pozitsiyaning legal yurishlari.
   */
  _san(m, legal) {
    const flags = moveFlags(m);
    const from = moveFrom(m);
    const to = moveTo(m);
    const promo = movePromo(m);
    let s;
    if (flags & F_CASTLE_K) s = 'O-O';
    else if (flags & F_CASTLE_Q) s = 'O-O-O';
    else {
      const type = this.board[from] & 7;
      const capture = (flags & F_CAPTURE) !== 0;
      if (type === PAWN) {
        s = (capture ? 'abcdefgh'[from & 7] + 'x' : '') + sqToAlg(to);
        if (promo) s += '=' + PROMO_CHAR[promo].toUpperCase();
      } else {
        s = typeToChar(type).toUpperCase();
        let sameFile = false;
        let sameRank = false;
        let ambiguous = false;
        for (let i = 0; i < legal.length; i++) {
          const o = legal[i];
          const of = moveFrom(o);
          if (of === from || moveTo(o) !== to || (this.board[of] & 7) !== type) continue;
          ambiguous = true;
          if ((of & 7) === (from & 7)) sameFile = true;
          if ((of >> 4) === (from >> 4)) sameRank = true;
        }
        if (ambiguous) {
          if (!sameFile) s += 'abcdefgh'[from & 7];
          else if (!sameRank) s += (from >> 4) + 1;
          else s += sqToAlg(from);
        }
        if (capture) s += 'x';
        s += sqToAlg(to);
      }
    }
    this._make(m);
    if (this.inCheck()) s += this._hasLegal() ? '+' : '#';
    this._unmake();
    return s;
  }

  /** Ichki yurishni ochiq obyektga aylantiradi (yurishdan OLDIN chaqiriladi). */
  _toPublic(m, legal) {
    const from = moveFrom(m);
    const to = moveTo(m);
    const promo = movePromo(m);
    const flags = moveFlags(m);
    const p = this.board[from];
    let f = '';
    if (flags & F_CASTLE_K) f = 'k';
    else if (flags & F_CASTLE_Q) f = 'q';
    else {
      if (flags & F_DOUBLE) f += 'b';
      if (flags & F_EP) f += 'e';
      else if (flags & F_CAPTURE) f += 'c';
      if (promo) f += 'p';
    }
    const move = {
      from: sqToAlg(from),
      to: sqToAlg(to),
      color: this.turn,
      piece: typeToChar(p),
      flags: f || 'n',
      san: this._san(m, legal),
    };
    if (flags & F_CAPTURE) move.captured = flags & F_EP ? 'p' : typeToChar(this.board[to]);
    if (promo) move.promotion = PROMO_CHAR[promo];
    return move;
  }

  /**
   * Legal yurishlar: `[{ from, to, promotion?, flags, piece, color, captured?, san }]`.
   * flags: n oddiy · b piyoda 2 katak · c urish · e en passant · p promotion · k/q rokirovka (qisqa/uzun).
   */
  legalMoves() {
    const legal = this._legal();
    return legal.map((m) => this._toPublic(m, legal));
  }

  /** `from` katagidan legal yurishlar (UI da nuqtalarni ko'rsatish uchun). */
  legalMovesFrom(square) {
    const sq = algToSq(square);
    const legal = this._legal();
    return legal.filter((m) => moveFrom(m) === sq).map((m) => this._toPublic(m, legal));
  }

  /**
   * Yurishni bajaradi. `move`: `{ from, to, promotion? }`, UCI ('e2e4', 'e7e8q') yoki SAN ('Nf3', 'exd5', 'O-O', 'e8=Q').
   * Noqonuniy, noaniq yoki promotion ko'rsatilmagan bo'lsa Error tashlaydi. Bajarilgan yurishni (san bilan) qaytaradi.
   */
  makeMove(move) {
    const legal = this._legal();
    let found;
    if (typeof move === 'string' && !UCI_RE.test(move)) {
      found = this._findBySan(move, legal);
    } else {
      let from; let to; let promo = 0;
      if (typeof move === 'string') {
        from = algToSq(move.slice(0, 2));
        to = algToSq(move.slice(2, 4));
        promo = move[4] ? PROMO_CODE[move[4]] : 0;
      } else {
        from = algToSq(move && move.from);
        to = algToSq(move && move.to);
        promo = move && move.promotion ? PROMO_CODE[String(move.promotion).toLowerCase()] || -1 : 0;
        if (from < 0 || to < 0 || promo < 0) throw new Error('Noto\'g\'ri yurish obyekti');
      }
      const candidates = legal.filter((m) => moveFrom(m) === from && moveTo(m) === to);
      if (!candidates.length) throw new Error(`Noqonuniy yurish: ${sqToAlg(from)}${sqToAlg(to)}`);
      const needsPromo = movePromo(candidates[0]) !== 0;
      if (needsPromo && !promo) throw new Error('Promotion turi ko\'rsatilmagan');
      found = candidates.find((m) => movePromo(m) === (needsPromo ? promo : 0));
      if (found === undefined) throw new Error('Noqonuniy promotion');
    }
    const pub = this._toPublic(found, legal);
    this._make(found);
    return pub;
  }

  _findBySan(text, legal) {
    const norm = (s) => s.replace(/[+#!?]/g, '').replace(/=/g, '').replace(/0/g, 'O');
    const want = norm(String(text).trim());
    const hits = legal.filter((m) => norm(this._san(m, legal)) === want);
    if (hits.length !== 1) throw new Error(`Noto'g'ri yoki noaniq SAN: ${text}`);
    return hits[0];
  }

  /** Oxirgi yurishni qaytaradi. Tarix bo'sh bo'lsa false. */
  unmakeMove() {
    if (this._sp === 0) return false;
    this._unmake();
    return true;
  }

  // ---------- O'yin holati ----------

  /**
   * `color` ('w' | 'b') raqibning qirolini mot qila oladigan materialga egami (hech bo'lmaganda
   * hamkorlikdagi yurishlar bilan). Vaqt tugaganda: raqibda bunday material bo'lmasa — durang.
   * Qoida (lichess/chessops bilan bir xil): piyoda/rux/farzin bor → ha; faqat qirol → yo'q; qirol + bitta ot →
   * yo'q (agar raqibda qirol va farzindan boshqa dona bo'lmasa); qirol + bitta tur fil(lar) → yo'q (agar
   * taxtadagi hamma fillar bir rangli katakda va taxtada piyoda ham, ot ham bo'lmasa). Qolgan hammasi — ha.
   */
  hasMatingMaterial(color) {
    if (color !== 'w' && color !== 'b') throw new Error("hasMatingMaterial: 'w' yoki 'b' kerak");
    return !this._insufficient(color === 'w' ? WHITE : BLACK);
  }

  _insufficient(side) {
    const b = this.board;
    let own = 0; let ownN = 0; let ownB = 0; let ownHeavy = 0; // ownHeavy: piyoda, rux, farzin
    let oppOther = 0;                                           // raqibda qirol va farzindan boshqa donalar
    let pawns = 0; let knights = 0; let bishops = 0; let lightB = 0; let darkB = 0;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = b[sq];
      if (!p) continue;
      const type = p & 7;
      const mine = (p & BLACK) === side;
      if (type === PAWN) pawns++;
      else if (type === KNIGHT) knights++;
      else if (type === BISHOP) { bishops++; if (((sq >> 4) + (sq & 7)) & 1) lightB++; else darkB++; }
      if (mine) {
        own++;
        if (type === KNIGHT) ownN++;
        else if (type === BISHOP) ownB++;
        else if (type === PAWN || type === ROOK || type === QUEEN) ownHeavy++;
      } else if (type !== KING && type !== QUEEN) oppOther++;
    }
    if (ownHeavy) return false;
    if (ownN) return own <= 2 && oppOther === 0;
    if (ownB) return (lightB === 0 || darkB === 0) && pawns === 0 && knights === 0;
    return true;
  }

  /** Joriy pozitsiya shu o'yinda necha marta uchragan (hozirgisi ham sanaladi; kamida 1). */
  repetitionCount() {
    const h = this._stack;
    const n = this._sp / BLOCK;
    const limit = Math.min(this.halfmove, n);
    const lo = this._hash[0];
    const hi = this._hash[1];
    let count = 1;
    // k yarim yurish oldin: faqat k juft bo'lsa navbat bir xil. Blok j — j-yarim yurishdan oldingi pozitsiya xeshi.
    for (let k = 2; k <= limit; k += 2) {
      const base = (n - k) * BLOCK;
      if (h[base + 6] === lo && h[base + 7] === hi) count++;
    }
    return count;
  }

  /**
   * `{ over, result:'1-0'|'0-1'|'1/2-1/2'|null, reason:'checkmate'|'stalemate'|'insufficient'|'fifty'|'repetition'|null }`.
   * Tartib: mot/pat → yetarsiz material → 50 yurish (100 yarim yurish) → 3 marta takror. (Oxirgi yurish mot bersa — mot ustun.)
   */
  status() {
    if (!this._hasLegal()) {
      if (this.inCheck()) return { over: true, result: this.side === WHITE ? '0-1' : '1-0', reason: 'checkmate' };
      return { over: true, result: '1/2-1/2', reason: 'stalemate' };
    }
    if (this._insufficient(WHITE) && this._insufficient(BLACK)) return { over: true, result: '1/2-1/2', reason: 'insufficient' };
    if (this.halfmove >= 100) return { over: true, result: '1/2-1/2', reason: 'fifty' };
    if (this.repetitionCount() >= 3) return { over: true, result: '1/2-1/2', reason: 'repetition' };
    return { over: false, result: null, reason: null };
  }

  // ---------- Ichki make/unmake (int yurish) ----------

  _make(m) {
    const from = moveFrom(m);
    const to = moveTo(m);
    const promo = movePromo(m);
    const flags = moveFlags(m);
    const b = this.board;
    const side = this.side;
    const piece = b[from];
    let lo = this._hash[0];
    let hi = this._hash[1];
    const oldEp = this.epSq < 0 ? -1 : this._epHashFile();
    const oldCastling = this.castling;

    let captured;
    let capSq = to;
    if (flags & F_EP) {
      capSq = side === WHITE ? to - 16 : to + 16;
      captured = b[capSq];
      b[capSq] = 0;
    } else {
      captured = b[to];
    }
    let sp = this._sp;
    if (sp + BLOCK > this._stack.length) {
      const bigger = new Int32Array(this._stack.length * 2);
      bigger.set(this._stack);
      this._stack = bigger;
    }
    const st = this._stack;
    st[sp] = m; st[sp + 1] = captured; st[sp + 2] = oldCastling; st[sp + 3] = this.epSq;
    st[sp + 4] = this.halfmove; st[sp + 5] = piece; st[sp + 6] = lo; st[sp + 7] = hi;
    this._sp = sp + BLOCK;

    let i = pieceIndex(piece, from);
    lo ^= PIECE_LO[i]; hi ^= PIECE_HI[i];
    if (captured) { i = pieceIndex(captured, capSq); lo ^= PIECE_LO[i]; hi ^= PIECE_HI[i]; }

    const placed = promo ? side | promo : piece;
    b[from] = 0;
    b[to] = placed;
    i = pieceIndex(placed, to);
    lo ^= PIECE_LO[i]; hi ^= PIECE_HI[i];

    if (flags & (F_CASTLE_K | F_CASTLE_Q)) {
      const rook = side | ROOK;
      const rFrom = flags & F_CASTLE_K ? to + 1 : to - 2;
      const rTo = flags & F_CASTLE_K ? to - 1 : to + 1;
      b[rTo] = b[rFrom];
      b[rFrom] = 0;
      i = pieceIndex(rook, rFrom); lo ^= PIECE_LO[i]; hi ^= PIECE_HI[i];
      i = pieceIndex(rook, rTo); lo ^= PIECE_LO[i]; hi ^= PIECE_HI[i];
    }

    if ((piece & 7) === KING) this.kingSq[side >> 3] = to;
    this.castling = oldCastling & ~(CASTLE_MASK[from] | CASTLE_MASK[to]);
    lo ^= CASTLE_LO[oldCastling] ^ CASTLE_LO[this.castling];
    hi ^= CASTLE_HI[oldCastling] ^ CASTLE_HI[this.castling];
    this.epSq = flags & F_DOUBLE ? (from + to) >> 1 : -1;
    this.halfmove = (piece & 7) === PAWN || captured ? 0 : this.halfmove + 1;
    if (side === BLACK) this.fullmove++;
    this.side = side ^ BLACK;
    lo ^= SIDE_LO; hi ^= SIDE_HI;

    if (oldEp >= 0) { lo ^= EP_LO[oldEp]; hi ^= EP_HI[oldEp]; }
    if (flags & F_DOUBLE) { // yangi ep katagi faqat piyoda 2 katak yurganda paydo bo'ladi
      const newEp = this._epHashFile();
      if (newEp >= 0) { lo ^= EP_LO[newEp]; hi ^= EP_HI[newEp]; }
    }
    this._hash[0] = lo;
    this._hash[1] = hi;
  }

  _unmake() {
    const st = this._stack;
    const sp = this._sp - BLOCK;
    this._sp = sp;
    const m = st[sp];
    const captured = st[sp + 1];
    this.castling = st[sp + 2];
    this.epSq = st[sp + 3];
    this.halfmove = st[sp + 4];
    const piece = st[sp + 5];
    this._hash[0] = st[sp + 6];
    this._hash[1] = st[sp + 7];

    const from = moveFrom(m);
    const to = moveTo(m);
    const flags = moveFlags(m);
    const b = this.board;
    this.side ^= BLACK;
    const side = this.side;
    if (side === BLACK) this.fullmove--;

    b[from] = piece;
    if (flags & F_EP) {
      b[to] = 0;
      b[side === WHITE ? to - 16 : to + 16] = captured;
    } else {
      b[to] = captured;
    }
    if (flags & F_CASTLE_K) { b[to + 1] = b[to - 1]; b[to - 1] = 0; }
    else if (flags & F_CASTLE_Q) { b[to - 2] = b[to + 1]; b[to + 1] = 0; }
    if ((piece & 7) === KING) this.kingSq[side >> 3] = from;
  }

  // ---------- Perft (faqat testlar uchun) ----------

  /** Chuqurlik `depth` dagi legal barg tugunlari soni. */
  perft(depth) {
    if (depth <= 0) return 1;
    return this._perft(depth);
  }

  _perft(depth) {
    const moves = this._pool[depth] || (this._pool[depth] = []);
    moves.length = 0;
    generatePseudo(this, moves);
    const mover = this.side;
    let nodes = 0;
    for (let i = 0; i < moves.length; i++) {
      this._make(moves[i]);
      if (!isAttacked(this.board, this.kingSq[mover >> 3], this.side)) {
        nodes += depth === 1 ? 1 : this._perft(depth - 1);
      }
      this._unmake();
    }
    return nodes;
  }

  /** Nosozlikni topish uchun: har bir birinchi yurish bo'yicha perft(depth-1). Masalan `{ e2e4: 600, ... }`. */
  divide(depth) {
    const out = {};
    for (const m of this._legal()) {
      const key = sqToAlg(moveFrom(m)) + sqToAlg(moveTo(m)) + (movePromo(m) ? PROMO_CHAR[movePromo(m)] : '');
      this._make(m);
      out[key] = depth <= 1 ? 1 : this._perft(depth - 1);
      this._unmake();
    }
    return out;
  }
}
