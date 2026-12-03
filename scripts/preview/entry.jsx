// Faqat dasturchi uchun: o'yinni LMS siz brauzerda ochish (mock host). dist/ ga kirmaydi.
// Mock platforma: callbacklar `window.__log` ga yoziladi, saveState `window.__saveMode` ('ok' | 'error' | 'queued') bo'yicha o'zgaradi.
// Bu BACKEND ni isbotlamaydi — faqat o'yinning callback/saveState bilan ishlashini tekshirish uchun.
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Game from '../../src/ui/Game.jsx';

const q = new URLSearchParams(location.search);
const w = q.get('w') || '100%';
const h = q.get('h') || '100%';
const px = (v) => (/^\d+$/.test(v) ? `${v}px` : v);

window.__exits = 0;
window.__log = [];
window.__saveMode = 'ok';

function Host() {
  const [exited, setExited] = useState(false);
  const [lang, setLang] = useState(q.get('lang') || 'uz');
  const [saveState, setSaveState] = useState({ attempts: {} });
  const ref = useRef(saveState);
  ref.current = saveState;
  window.__setLang = setLang;              // testlar uchun: `lang` prop o'zgarsa partiya qayta boshlanmasligi kerak
  useEffect(() => {
    document.documentElement.lang = ['uz', 'ru', 'en'].includes(lang) ? lang : 'en';
    document.title = `Junior Chess — ${{ uz: 'Shaxmat', ru: 'Шахматы', en: 'Chess' }[lang] || 'Chess'}`;
  }, [lang]);

  const setOp = (id, part, status) => setSaveState((s) => ({ attempts: { ...s.attempts, [id]: { ...s.attempts[id], [part]: { status } } } }));
  const deliver = (id, part) => {
    setOp(id, part, 'saving');
    setTimeout(() => setOp(id, part, window.__saveMode === 'error' ? 'error' : window.__saveMode === 'queued' ? 'queued' : 'saved'), 30);
  };

  if (exited) return <main className="host-exit"><h1>Junior Chess</h1><button onClick={() => setExited(false)}>{({ uz: "O‘yinga qaytish", ru: 'Вернуться к игре', en: 'Back to chess' })[lang] || 'Back to chess'}</button></main>;
  return (
    <div id="host" style={{ width: px(w), height: px(h), margin: 0, position: 'relative' }}>
      <Game
        lang={lang}
        saveState={saveState}
        onAttemptStart={(p) => { window.__log.push({ type: 'start', p }); deliver(p.attemptId, 'start'); }}
        onAttemptEnd={(r) => { window.__log.push({ type: 'end', r }); deliver(r.attemptId, 'end'); }}
        onRetrySave={(id) => {
          window.__log.push({ type: 'retry', id });
          window.__saveMode = 'ok';
          const op = ref.current.attempts[id] || {};
          if (op.start && op.start.status === 'error') deliver(id, 'start');
          if (op.end && op.end.status === 'error') deliver(id, 'end');
        }}
        onExit={() => { window.__exits += 1; window.__log.push({ type: 'exit' }); setExited(true); }}
      />
    </div>
  );
}
const root = createRoot(document.getElementById('app'));
root.render(<Host />);
window.__unmount = () => root.unmount();      // testlar uchun: unmount da hamma taymer/audio tozalanishi kerak (qoida 10)
