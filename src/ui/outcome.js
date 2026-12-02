// Partiya tugash natijalari: vaqt tugashi, taslim, kelishilgan durang; urinish `data` yuki.
// Sof JS (Position faqat `hasMatingMaterial` uchun). Testlari: tests/outcome.test.js

const other = (c) => (c === 'w' ? 'b' : 'w');

/**
 * Vaqti tugagan `loser` uchun natija. Raqibda mot qilish materiali bo'lsa — raqib yutadi,
 * aks holda durang (reason ikkala holatda ham 'timeout').
 */
export function timeoutResult(loser, pos) {
  const winner = other(loser);
  if (pos.hasMatingMaterial(winner)) return { result: winner === 'w' ? '1-0' : '0-1', reason: 'timeout' };
  return { result: '1/2-1/2', reason: 'timeout' };
}

export function resignResult(resigner) {
  return { result: resigner === 'w' ? '0-1' : '1-0', reason: 'resign' };
}

export const agreedDrawResult = () => ({ result: '1/2-1/2', reason: 'agreed_draw' });

export const winnerOf = (result) => (result === '1-0' ? 'w' : result === '0-1' ? 'b' : null);

/** `onAttemptEnd.data` (JSON, < 1 MiB). PvP da `playerColor` null (bitta o'yinchi yo'q), g'olib `winner` da. */
export function buildData({ result, reason, playerColor, timeControl, san }) {
  return {
    result: result ?? null,
    reason: reason ?? null,
    winner: winnerOf(result),
    playerColor: playerColor ?? null,
    timeControl,
    san: [...san],
  };
}
