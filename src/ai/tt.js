// Transposition table (Hard). Sof JS, typed array lar (GC yo'q). Kalit — Position ning 64 bitli Zobrist xeshi (lo/hi Int32).
// Har qidiruvga o'z jadvali beriladi (createSearch ichida) — shu tufayli natija oldingi qidiruvlarga bog'liq emas (deterministik).
export const TT_EXACT = 1;   // aniq qiymat
export const TT_LOWER = 2;   // qiymat >= score (beta kesish)
export const TT_UPPER = 3;   // qiymat <= score (fail-low)

export class TransTable {
  /** @param bits jadval hajmi = 2^bits yozuv (16 -> 65 536, ~1 MB) */
  constructor(bits = 16) {
    const size = 1 << bits;
    this.mask = size - 1;
    this.lo = new Int32Array(size);
    this.hi = new Int32Array(size);
    this.depth = new Int8Array(size);
    this.flag = new Int8Array(size);       // 0 = bo'sh
    this.score = new Int32Array(size);
    this.move = new Int32Array(size);
  }

  /** Yozuv indeksi yoki -1. */
  find(lo, hi) {
    const i = lo & this.mask;
    return this.flag[i] !== 0 && this.lo[i] === lo && this.hi[i] === hi ? i : -1;
  }

  /**
   * Yozish. Almashtirish: bo'sh, bir xil pozitsiya yoki chuqurlik kam bo'lmasa. Bir xil pozitsiyada yangi yurish
   * bo'lmasa eski "hash move" saqlanadi.
   */
  store(lo, hi, depth, flag, score, move) {
    const i = lo & this.mask;
    const same = this.flag[i] !== 0 && this.lo[i] === lo && this.hi[i] === hi;
    if (this.flag[i] !== 0 && !same && depth < this.depth[i]) return;
    if (same && !move) move = this.move[i];
    this.lo[i] = lo;
    this.hi[i] = hi;
    this.depth[i] = depth;
    this.flag[i] = flag;
    this.score[i] = score;
    this.move[i] = move;
  }
}
