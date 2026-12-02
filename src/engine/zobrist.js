// Zobrist kalitlari: 64 bitli xesh ikkita 32 bitli qism (lo, hi) sifatida. Deterministik (qat'iy urug'li PRNG),
// shuning uchun xesh qiymatlari ishga tushirishlar orasida bir xil — testlar va o'yin tarixi barqaror.
// 3 marta takrorlanish (status) va keyinchalik transposition table (6-bosqich) shu xeshdan foydalanadi.

function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) | 0;
  };
}

const rnd = mulberry32(0x9E3779B9);
const table = (n) => {
  const a = new Int32Array(n);
  for (let i = 0; i < n; i++) a[i] = rnd();
  return a;
};

export const PIECE_LO = table(12 * 64);
export const PIECE_HI = table(12 * 64);
export const CASTLE_LO = table(16);
export const CASTLE_HI = table(16);
export const EP_LO = table(8);   // en passant fayli (faqat urish mumkin bo'lsa xeshga kiradi)
export const EP_HI = table(8);
export const SIDE_LO = rnd();    // qora yuradi
export const SIDE_HI = rnd();

/** (dona kodi, 0x88 katak) → PIECE_* massividagi indeks. Dona: tur 1..6 | rang 0/8. */
export const pieceIndex = (piece, sq) => ((((piece & 7) - 1) + (piece >> 3) * 6) << 6) | ((sq >> 4) << 3) | (sq & 7);
