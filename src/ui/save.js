// saveState (platformadan) -> ko'rsatiladigan holat. Qoida: "saved" faqat NATIJA haqiqatan saqlanganda;
// queued / saving / error / hali yuborilmagan holatlar hech qachon "Saqlandi" bo'lib ko'rinmaydi (guide §7).
// Testlari: tests/save.test.js

export const SAVE_KINDS = ['idle', 'saving', 'queued', 'saved', 'error'];

const statusOf = (part) => {
  const s = part && part.status;
  return SAVE_KINDS.includes(s) ? s : 'idle';
};

/**
 * `saveState.attempts[attemptId]` -> `{ kind, startError, endError }`.
 *  - boshlash yoki natija xato bo'lsa: error (qaysi biri — flaglarda; boshlash xatosi natija hali yuborilmagan bo'lsa ham ko'rinadi)
 *  - natija hali yuborilmagan (end idle): idle
 *  - aks holda eng "yomon" holat: saving > queued > saved
 */
export function describeSave(saveState, attemptId) {
  const op = saveState && saveState.attempts ? saveState.attempts[attemptId] : null;
  const start = statusOf(op && op.start);
  const end = statusOf(op && op.end);
  const startError = start === 'error';
  const endError = end === 'error';
  if (startError || endError) return { kind: 'error', startError, endError };
  if (end === 'idle') return { kind: start === 'saving' ? 'saving' : start === 'queued' ? 'queued' : 'idle', startError, endError };
  if (end === 'saving' || start === 'saving') return { kind: 'saving', startError, endError };
  if (end === 'queued' || start === 'queued') return { kind: 'queued', startError, endError };
  return { kind: 'saved', startError, endError };
}

/** Eski urinishlar ro'yxatidan hali tasdiqlanmaganlari (saved emaslari) — yangi o'yin ularni yashirmasligi kerak. */
export function unconfirmed(history, saveState) {
  return history
    .map((h) => ({ ...h, save: describeSave(saveState, h.attemptId) }))
    .filter((h) => h.save.kind !== 'saved');
}
