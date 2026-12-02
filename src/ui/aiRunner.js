// AI qidiruvini UI oqimida bo'laklab yurgizadi (Web Worker yo'q — CLAUDE.md qoida 3).
// Har step() dan keyin brauzerga navbat beriladi (MessageChannel; bo'lmasa setTimeout 0), shuning uchun
// "O'ylamoqda…" animatsiyasi va tugmalar qotmaydi. Sof JS (React yo'q). Testlari: tests/airunner.test.js
//
//   const job = runSearch(createSearch(pos, 'normal'), { minDelayMs: 600, onMove: (move) => ... });
//   job.cancel();   // yangi o'yin, pauza, unmount — hech qanday taymer/port qolmaydi

/**
 * @param search   `{ step() -> { done, move?, progress } }`
 * @param opts     `minDelayMs` — o'ylash boshlanganidan shuncha vaqt o'tmaguncha yurish berilmaydi (sun'iy kechikish),
 *                 `onProgress(p)`, `onMove(move, result)`, `now` (testlar uchun)
 * @returns `{ cancel() }`
 */
export function runSearch(search, opts = {}) {
  const now = opts.now || (() => performance.now());
  const start = now();
  let cancelled = false;
  let timer = null;
  const channel = typeof MessageChannel !== 'undefined' ? new MessageChannel() : null;

  const post = () => {
    if (channel) channel.port2.postMessage(0);
    else timer = setTimeout(tick, 0);
  };

  function deliver(result) {
    const wait = Math.max(0, (opts.minDelayMs || 0) - (now() - start));
    timer = setTimeout(() => {
      timer = null;
      if (!cancelled) {
        cleanup();
        if (opts.onMove) opts.onMove(result.move, result);
      }
    }, wait);
  }

  function tick() {
    if (cancelled) return;
    let r;
    try {
      r = search.step();
    } catch (e) {
      cleanup();
      if (opts.onError) opts.onError(e);
      return;
    }
    if (r.done) { deliver(r); return; }
    if (opts.onProgress) opts.onProgress(r.progress);
    post();
  }

  function cleanup() {
    if (channel) { channel.port1.onmessage = null; channel.port1.close(); channel.port2.close(); }
  }

  if (channel) channel.port1.onmessage = tick;
  post();

  return {
    cancel() {
      cancelled = true;
      if (timer != null) { clearTimeout(timer); timer = null; }
      cleanup();
    },
  };
}
