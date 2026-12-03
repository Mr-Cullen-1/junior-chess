import { useEffect, useRef, useState } from 'react';

export const CHECKMATE_REVEAL_MS = 3000;

/** Presentation only: the attempt/clock finish immediately in Game. */
export function useCheckmateReveal(attemptId, blocked) {
  const [readyId, setReadyId] = useState(null);
  const budget = useRef({ id: null, remaining: CHECKMATE_REVEAL_MS });
  const pending = !!attemptId && readyId !== attemptId;
  useEffect(() => {
    if (!pending) return undefined;
    if (budget.current.id !== attemptId) budget.current = { id: attemptId, remaining: CHECKMATE_REVEAL_MS };
    if (blocked) return undefined;
    const activeBudget = budget.current;
    let started = 0;
    let timer = null;
    const stop = () => {
      if (timer === null) return;
      clearTimeout(timer);
      timer = null;
      activeBudget.remaining = Math.max(0, activeBudget.remaining - (performance.now() - started));
    };
    const resume = () => {
      if (document.hidden || timer !== null) return;
      started = performance.now();
      timer = setTimeout(() => { timer = null; setReadyId(attemptId); }, activeBudget.remaining);
    };
    const visibility = () => { if (document.hidden) stop(); else resume(); };
    document.addEventListener('visibilitychange', visibility);
    resume();
    return () => { stop(); document.removeEventListener('visibilitychange', visibility); };
  }, [attemptId, pending, blocked]);
  return { pending, skip: () => setReadyId(attemptId) };
}
