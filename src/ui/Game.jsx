import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Board from './Board.jsx';
import MoveList from './MoveList.jsx';
import SetupScreen from './SetupScreen.jsx';
import ProfileScreen from './ProfileScreen.jsx';
import { DEFAULT_IDENTITY } from './Personalization.jsx';
import { PlayerCard, MaterialBar, ActionBar, ClockText, Coach, GameBar } from './Hud.jsx';
import { BOARD_FRAME } from './PromotionPicker.jsx';
import { MenuDialog, HelpDialog, ConfirmDialog, ResignDialog, PauseOverlay, GameOverDialog, SaveChip } from './Dialogs.jsx';
import { createSound } from './sound.js';
import { viewAt } from './review.js';
import { useGame } from './useGame.js';
import { useCheckmateReveal } from './useCheckmateReveal.js';
import { Attempt, outcomeFor } from './attempt.js';
import { describeSave, unconfirmed } from './save.js';
import { agreedDrawResult, buildData, resignResult, timeoutResult } from './outcome.js';
import {
  DEFAULT_TIME_CONTROL, createClock, flagged, pauseClock, resumeClock, startClock, stopClock, switchClock, timeControlById,
} from './clock.js';
import { capturedSummary, materialShare } from './gameModel.js';
import { runSearch } from './aiRunner.js';
import { createSearch } from '../ai/search.js';
import { thinkDelay } from '../ai/levels.js';
import { colorName, normLang, t } from './i18n.js';
import { DEFAULT_BOARD_THEME, DEFAULT_UI_THEME, themeVars } from './theme.js';
import { PIECE_IMG } from './assets/pieces.js';
import { DEFAULT_PIECE_STYLE, PieceStyleContext, PieceCollectionContext } from './pieces.js';
import { CSS } from './styles.js';

export const gameCenterManifest = {
  contractVersion: 1,
  gameId: 'chess',
  version: '1.2.0',
  kind: 'mixed',
  title: { uz: 'Shaxmat', ru: 'Шахматы', en: 'Chess' },
  languages: ['uz', 'ru', 'en'],
  ageRange: { min: 7 },
  orientation: 'any',
  devices: { mobile: true, desktop: true },
  modeIds: ['pvp', 'easy', 'normal', 'hard'],
  levelIds: [],
  requiredCapabilities: [],
  dependencies: [],
  scoreVersion: 1,
  metrics: { moves: { min: 0, integer: true } },
  bestResult: null
};

const FRAME = BOARD_FRAME;  // px, taxta ramkasi (styles.js dagi --frame bilan bir xil)
const BAR = 12;           // px, material paneli (keng maketda taxta yonida)
const SLOT_GAP = 12;
const WIDE_PAD_X = 20;    // keng maket: sahna chetlari, yuqori panel balandligi, ustun oralig'i (styles.js bilan mos)
const WIDE_PAD_Y = 14;
const BAR_H = 58;
const WIDE_GAP = 22;
const HISTORY_MAX = 20;

/** Element o'lchamini kuzatadi (viewport ga emas, konteynerga qarab maket — CLAUDE.md qoida 7). */
function useBox() {
  const [el, ref] = useState(null);      // callback ref: element almashsa (keng <-> tik) kuzatuv qayta ulanadi
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    if (!el) return undefined;
    const read = () => {
      const w = Math.round(el.clientWidth);
      const h = Math.round(el.clientHeight);
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    };
    read();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', read);
      return () => window.removeEventListener('resize', read);
    }
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [ref, box];
}

const DEFAULT_CONFIG = { mode: 'pvp', level: 'easy', color: 'w', names: { w: '', b: '' }, time: DEFAULT_TIME_CONTROL, autoFlip: true };
const LEVEL_LABEL = { easy: 'lvEasy', normal: 'lvNormal', hard: 'lvHard' };

export default function Game({ lang: langProp, saveState, onAttemptStart, onAttemptEnd, onRetrySave, onExit }) {
  const lang = normLang(langProp);
  const { view, movesFrom, play, undo: undoMove, end: endGame, reset: resetGame, position } = useGame();

  const [screen, setScreen] = useState('setup');            // 'setup' | 'game'
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [session, setSession] = useState(null);            // o'ynalayotgan partiya sozlamalari (setup dan nusxa)
  const [flipped, setFlipped] = useState(false);
  const [themeId, setThemeId] = useState(DEFAULT_BOARD_THEME);
  const [pieceStyle, setPieceStyle] = useState(DEFAULT_PIECE_STYLE);   // '3d' | '2d' (sessiya ichida)
  const [collection, setCollection] = useState('origins');
  const [identity, setIdentity] = useState(DEFAULT_IDENTITY);
  const [profileOpen, setProfileOpen] = useState(false);
  const [preferences, setPreferences] = useState({ motion:true, coordinates:true, legalHints:true });
  const resumeAfterProfile = useRef(false);
  const [uiTheme, setUiTheme] = useState(DEFAULT_UI_THEME);   // och (standart) / qorong'i; sessiya ichida
  const [dialog, setDialog] = useState(null);              // null | menu | resign | draw | leave-exit | leave-menu
  const [resultDismissed, setResultDismissed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [history, setHistory] = useState([]);              // { attemptId, outcome, result, moves } — saqlash holatini kuzatish uchun
  const [final, setFinal] = useState(null);                // { attemptId, seconds }
  const [hint, setHint] = useState(null);                  // { from, to } — maslahat strelkasi
  const [hinting, setHinting] = useState(false);            // maslahat hisoblanmoqda (taxta qotadi)
  const hintJob = useRef(null);
  const [soundOn, setSoundOn] = useState(true);              // sessiya ichida (saqlanmaydi, A.8)
  const [reviewPly, setReviewPly] = useState(null);          // taxtani ko'rish: null = oxirgi pozitsiya
  const soundRef = useRef(null);

  // Callback va saveState havolalari ref orqali o'qiladi: ular yangilansa partiya qayta boshlanmaydi (qoida 10)
  const cb = useRef({});
  cb.current = { onAttemptStart, onAttemptEnd, onRetrySave, onExit };
  const attemptRef = useRef(null);
  if (!attemptRef.current) attemptRef.current = new Attempt({ modeId: 'pvp' });
  const clockRef = useRef(null);          // o'zgarmas soat holati yoki null (cheksiz)
  const clockHist = useRef([]);           // har yurishdan oldingi soat (Undo vaqtni qaytarishi uchun)
  const live = useRef({});                // oxirgi render holati (barqaror callbacklar o'qishi uchun)
  live.current = { view, session, screen, paused };
  const mateId = screen === 'game' && view.over && view.reason === 'checkmate' ? attemptRef.current.id : null;
  const { pending: matePending, skip: skipMateReveal } = useCheckmateReveal(mateId, !!dialog || profileOpen);

  // ---------- urinish: boshlash / tugatish (roppa-rosa bir marta) ----------

  const finishAttempt = useCallback((outcome, result, reason) => {
    const a = attemptRef.current;
    if (!a.active) return;
    const { view: v, session: s } = live.current;
    const moves = v.moves.length;
    const payload = a.end({
      outcome,
      reason,
      metrics: { moves },
      data: buildData({
        result, reason, playerColor: s.humanColor, san: v.moves.map((m) => m.san),
        timeControl: s.tc.base == null ? 'none' : s.tc.label,
      }),
    });
    if (!payload) return;
    if (clockRef.current) clockRef.current = stopClock(clockRef.current, performance.now());
    if (cb.current.onAttemptEnd) cb.current.onAttemptEnd(payload);
    setHistory((h) => [...h, { attemptId: payload.attemptId, outcome, result, moves }].slice(-HISTORY_MAX));
    setFinal({ attemptId: payload.attemptId, seconds: payload.durationSeconds });
  }, []);

  /** Pozitsiya yoki vaqt/taslim/durang bilan tugagan partiya -> natija. Qayta chaqirilsa e'tiborsiz (guard Attempt da). */
  useEffect(() => {
    if (screen === 'game' && view.over && session) finishAttempt(outcomeFor(session.modeId, view.result, session.humanColor), view.result, view.reason);
  }, [screen, session, view.over, view.result, view.reason, finishAttempt]);

  const abortAttempt = useCallback(() => finishAttempt('aborted', null, 'player_exit'), [finishAttempt]);

  const startGame = useCallback((cfg) => {
    const a = attemptRef.current;
    if (a.active) abortAttempt();                         // bir vaqtda bitta tugallanmagan urinish
    const tc = timeControlById(cfg.time);
    const pvp = cfg.mode === 'pvp';
    const modeId = pvp ? 'pvp' : cfg.level;
    const humanColor = pvp ? null : (cfg.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : cfg.color);
    a.modeId = modeId;
    resetGame();
    clockHist.current = [];
    const c = createClock(tc);
    clockRef.current = c ? startClock(c, performance.now(), 'w') : null;
    setSession({ modeId, humanColor, tc, names: cfg.names, autoFlip: pvp && cfg.autoFlip });
    setFlipped(humanColor === 'b');
    setResultDismissed(false);
    setPaused(false);
    setDialog(null);
    setFinal(null);
    setReviewPly(null);
    const payload = a.start();
    if (cb.current.onAttemptStart) cb.current.onAttemptStart(payload);
    setScreen('game');
  }, [resetGame, abortAttempt]);

  // ---------- vkladka yashirilsa: soat va faol vaqt to'xtaydi (A.9) ----------

  const pauseGame = useCallback(() => {
    const a = attemptRef.current;
    if (!a.active || a.paused) return;
    a.pause();
    if (clockRef.current) clockRef.current = pauseClock(clockRef.current, performance.now());
    setPaused(true);
  }, []);

  const resumeGame = useCallback(() => {
    const a = attemptRef.current;
    if (!a.active || !a.paused) return;
    a.resume();
    if (clockRef.current) clockRef.current = resumeClock(clockRef.current, performance.now());
    setPaused(false);
  }, []);

  const openProfile = () => {
    resumeAfterProfile.current = screen === 'game' && !paused && !view.over;
    pauseGame();
    setDialog(null);
    setProfileOpen(true);
  };
  const closeProfile = () => {
    setProfileOpen(false);
    if (resumeAfterProfile.current && !document.hidden) resumeGame();
    resumeAfterProfile.current = false;
  };
  const resetPersonalization = () => {
    setIdentity(DEFAULT_IDENTITY);
    setCollection('origins'); setThemeId(DEFAULT_BOARD_THEME); setUiTheme(DEFAULT_UI_THEME);
    setPieceStyle(DEFAULT_PIECE_STYLE); setSoundOn(true);
    setPreferences({ motion:true, coordinates:true, legalHints:true });
  };

  useEffect(() => {
    const onVis = () => { if (document.hidden || document.visibilityState === 'hidden') pauseGame(); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [pauseGame]);

  // ---------- vaqt tugashi ----------

  useEffect(() => {
    if (screen !== 'game' || view.over || paused || !clockRef.current) return undefined;
    const id = setInterval(() => {
      const f = flagged(clockRef.current, performance.now());
      if (!f) return;
      const r = timeoutResult(f, position());
      endGame(r.result, r.reason);
    }, 100);
    return () => clearInterval(id);
  }, [screen, view.over, paused, position, endGame]);

  // ---------- Auto-Flip: yuruvchi tomon pastda ----------

  const autoFlip = !!(session && session.autoFlip);
  useEffect(() => {
    if (screen === 'game' && autoFlip && !view.over) setFlipped(view.turn === 'b');
  }, [screen, autoFlip, view.turn, view.over]);

  // ---------- harakatlar ----------

  const onMove = useCallback((from, to, promotion) => {
    const { paused: p } = live.current;
    const a = attemptRef.current;
    if (p || !a.active) return;
    const now = performance.now();
    const before = clockRef.current;
    if (before) {
      const f = flagged(before, now);
      if (f) {                                            // yurish vaqtida soat allaqachon tugagan
        const r = timeoutResult(f, position());
        endGame(r.result, r.reason);
        return;
      }
    }
    const mv = play(from, to, promotion);
    if (!mv) return;
    clockHist.current.push(before);
    if (before) clockRef.current = switchClock(before, now, mv.color);
  }, [play, position, endGame]);

  /** Oxirgi `n` yarim yurishni qaytaradi (PvP: 1, kompyuterga qarshi: 2 — kompyuterning va o'zimizning yurishimiz). */
  const undoPlies = useCallback((n) => {
    if (live.current.paused) return;
    let prev;
    for (let i = 0; i < n; i++) {
      if (!undoMove()) break;
      prev = clockHist.current.pop();
    }
    // O'yinchi o'ylagan vaqt ham, inkrement ham qaytariladi (taxminan "yurish bo'lmagandek")
    if (prev) clockRef.current = { ...prev, since: performance.now() };
  }, [undoMove]);

  // ---------- kompyuter yurishi ----------
  const humanColor = session ? session.humanColor : null;
  const aiColor = humanColor ? (humanColor === 'w' ? 'b' : 'w') : null;
  const aiTurn = screen === 'game' && !!aiColor && !view.over && !paused && view.turn === aiColor;
  const aiLevel = session ? session.modeId : null;

  useEffect(() => {
    if (!aiTurn) return undefined;
    // Qidiruv bo'laklab yuradi (aiRunner): orasida brauzer chizadi. Pauza / yangi o'yin / unmount — bekor qilinadi.
    const job = runSearch(createSearch(position(), aiLevel), {
      minDelayMs: thinkDelay(aiLevel),
      onMove: (mv) => { if (mv) onMove(mv.from, mv.to, mv.promotion); },
      onError: () => {                                  // kutilmagan xato: o'yin to'xtab qolmasin — birinchi legal yurish
        const first = position().legalMoves()[0];
        if (first) onMove(first.from, first.to, first.promotion);
      },
    });
    return () => job.cancel();
  }, [aiTurn, aiLevel, view.version, position, onMove]);

  // ---------- maslahat (Hint) ----------
  const humanTurn = screen === 'game' && !!humanColor && !view.over && !paused && view.turn === humanColor;
  const canHint = humanTurn && !hinting;
  const minLeft = humanColor === 'b' ? 3 : 2;          // 2 yarim yurish qaytarilgach qora uchun kompyuterning ochilish yurishi qoladi
  const canUndo = humanTurn && !hinting && view.moves.length >= minLeft;

  const requestHint = useCallback(() => {
    if (!canHint) return;
    if (hintJob.current) hintJob.current.cancel();
    setHint(null);
    setHinting(true);
    // Eng kuchli daraja, qisqa vaqt. Qidiruv bo'laklab yuradi; shu vaqtda taxta qotgan (pos o'zgarmasligi uchun).
    hintJob.current = runSearch(createSearch(position(), 'hard', { timeMs: 800 }), {
      onMove: (mv) => { hintJob.current = null; setHinting(false); setHint(mv ? { from: mv.from, to: mv.to } : null); },
      onError: () => { hintJob.current = null; setHinting(false); },
    });
  }, [canHint, position]);

  // Yurish / Undo / pauza / ekran almashganda maslahat bekor qilinadi; unmount da ham
  useEffect(() => () => {
    if (hintJob.current) { hintJob.current.cancel(); hintJob.current = null; }
    setHinting(false);
    setHint(null);
  }, [view.version, paused, screen]);
  // Strelka 3 soniyadan keyin o'chadi
  useEffect(() => {
    if (!hint) return undefined;
    const id = setTimeout(() => setHint(null), 3000);
    return () => clearTimeout(id);
  }, [hint]);

  // ---------- tovush (Web Audio; birinchi bosishda yoqiladi, o'chirish mumkin, xato o'yinni to'xtatmaydi) ----------
  useEffect(() => {
    const snd = createSound();
    soundRef.current = snd;
    return () => { snd.dispose(); soundRef.current = null; };
  }, []);
  useEffect(() => { if (soundRef.current) soundRef.current.setEnabled(soundOn); }, [soundOn]);

  const prevMoves = useRef(0);
  useEffect(() => {
    const len = view.moves.length;
    const snd = soundRef.current;
    if (snd && screen === 'game' && len === prevMoves.current + 1 && !view.over) {   // faqat yangi yurish (undo/reset emas); mot — yakun ovozi
      const m = view.last;
      snd.play(view.inCheck ? 'check' : (m.flags === 'k' || m.flags === 'q') ? 'castle' : m.captured ? 'capture' : 'move');
    }
    prevMoves.current = len;
  }, [view.version]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const snd = soundRef.current;
    if (!snd || screen !== 'game' || !view.over) return;
    const hc = session ? session.humanColor : null;
    const humanWon = hc && view.result === (hc === 'w' ? '1-0' : '0-1');
    snd.play(view.result === '1/2-1/2' ? 'draw' : hc ? (humanWon ? 'win' : 'lose') : 'win');
  }, [screen, view.over]); // eslint-disable-line react-hooks/exhaustive-deps

  const goSetup = useCallback(() => { setDialog(null); setScreen('setup'); }, []);

  const leave = useCallback((then) => {                  // then: 'exit' | 'menu'
    const a = attemptRef.current;
    const { view: lv, session: ls } = live.current;
    if (lv.over && a.active) finishAttempt(outcomeFor(ls.modeId, lv.result, ls.humanColor), lv.result, lv.reason);
    if (a.active) {
      if (live.current.view.moves.length > 0) { setDialog(then === 'exit' ? 'leave-exit' : 'leave-menu'); return; }
      abortAttempt();
    }
    if (then === 'exit') { if (cb.current.onExit) cb.current.onExit(); } else goSetup();
  }, [finishAttempt, abortAttempt, goSetup]);

  const confirmLeave = useCallback((then) => {
    abortAttempt();
    setDialog(null);
    if (then === 'exit') { if (cb.current.onExit) cb.current.onExit(); } else goSetup();
  }, [abortAttempt, goSetup]);

  // ---------- ko'rinish ma'lumotlari ----------

  const [rootRef, root] = useBox();
  const [slotRef, slot] = useBox();
  const wide = root.w >= 560 && root.w / Math.max(1, root.h) >= 1.2;
  const compact = !wide && root.h > 0 && root.h < 600;
  // Keng maket: taxta o'lchami butun sahnadan hisoblanadi (yuqori panel + yon panel ayirib), tik maket: taxta joyidan (slot) o'lchanadi.
  const showBar = wide && root.h >= 520;
  const sideW = Math.max(260, Math.min(340, Math.round(root.w * 0.29)));
  let avail;
  if (wide) {
    const h = root.h - 2 * WIDE_PAD_Y - (showBar ? BAR_H + 10 : 0);
    const w = root.w - 2 * WIDE_PAD_X - sideW - WIDE_GAP - (BAR + SLOT_GAP);
    avail = Math.min(w, h, 710);
  } else {
    avail = Math.min(slot.w, slot.h);
  }
  // Give supplied decorative frames room on desktop while preserving 40 px hit targets.
  const boardFrame = wide && themeId.startsWith('collection-')
    ? Math.max(FRAME, Math.min(56, Math.floor(avail * .1), Math.floor((avail - 320) / 2))) : FRAME;
  const sq = Math.max(0, Math.floor((avail - 2 * boardFrame) / 8));
  const boardPx = sq * 8 + 2 * boardFrame;
  const bodyW = boardPx + BAR + SLOT_GAP + WIDE_GAP + sideW;

  // Taxtani ko'rish (o'yin tugagach, natija oynasi yopilgan): tanlangan yarim yurishdagi pozitsiya
  const inReview = screen === 'game' && view.over && resultDismissed;
  const shownPly = reviewPly === null ? view.moves.length : Math.min(reviewPly, view.moves.length);
  const boardView = useMemo(
    () => (inReview && shownPly < view.moves.length ? viewAt(view.moves, shownPly) : view),
    [inReview, shownPly, view],
  );
  const summary = useMemo(() => capturedSummary(boardView.moves), [boardView.moves]);
  const share = materialShare(summary.diff);
  const sans = useMemo(() => view.moves.map((m) => m.san), [view.moves]);

  const nameOf = (color) => {
    if (humanColor) return color === humanColor ? (identity.name.trim() || `${t(lang, 'you')} (${colorName(lang, color)})`) : `AI · ${t(lang, LEVEL_LABEL[aiLevel])}`;
    const typed = session && session.names[color] ? session.names[color].trim() : '';
    return typed || (color==='w'?identity.name.trim():'') || colorName(lang, color);
  };

  const outcomeOf = (color) => {
    if (!view.over) return null;
    if (view.result === '1/2-1/2') return 'draw';
    return (view.result === '1-0') === (color === 'w') ? 'win' : null;
  };

  const hasClock = !!(session && session.tc.base != null);
  const card = (color) => (
    <PlayerCard
      key={color}
      lang={lang}
      color={color}
      name={nameOf(color)}
      active={!view.over && view.turn === color}
      inCheck={view.inCheck}
      outcome={outcomeOf(color)}
      captured={summary[color]}
      advantage={color === 'w' ? Math.max(0, summary.diff) : Math.max(0, -summary.diff)}
      clock={hasClock ? <ClockText lang={lang} clockRef={clockRef} color={color} /> : null}
      ai={aiColor === color ? { level: aiLevel, label: t(lang, LEVEL_LABEL[aiLevel]) } : null}
      thinking={aiTurn && aiColor === color}
      identity={color === (humanColor || 'w') ? identity : null}
    />
  );
  // Murabbiy (robot) matni: holatga qarab. Kompyuter o'ylayotganda — "o'ylayapman", shoh xavfda — ogohlantirish.
  let coach = { pose: 'idle', key: 'coachYou', tone: 'go' };
  if (view.over) coach = inReview ? { pose: 'explain', key: 'coachReview', tone: 'info' } : { pose: 'success', key: 'coachDone', tone: 'info' };
  else if (hinting) coach = { pose: 'think', key: 'coachHint', tone: 'info' };
  else if (aiTurn) coach = { pose: 'think', key: 'coachThinking', tone: 'info' };
  else if (view.inCheck) coach = { pose: 'point', key: 'coachCheck', tone: 'check' };
  else if (!humanColor) coach = { pose: view.moves.length ? 'idle' : 'wave', text: t(lang, 'turnOf', { side: nameOf(view.turn) }), tone: 'go' };
  else if (!view.moves.length) coach = { pose: 'wave', key: 'coachStart', tone: 'go' };
  const coachText = coach.text || t(lang, coach.key);
  const modeLabel = session ? (session.modeId === 'pvp' ? t(lang, 'modePvp') : `${t(lang, 'modePvc')} · ${t(lang, LEVEL_LABEL[session.modeId])}`) : '';

  const topColor = flipped ? 'w' : 'b';
  const bottomColor = flipped ? 'b' : 'w';

  const actions = view.over
    ? [
      { id: 'prev', icon: 'back', label: 'actPrev', disabled: !inReview || shownPly <= 0, onClick: () => setReviewPly(Math.max(0, shownPly - 1)) },
      { id: 'next', icon: 'arrow-right', label: 'actNext', disabled: !inReview || shownPly >= view.moves.length, onClick: () => setReviewPly(Math.min(view.moves.length, shownPly + 1)) },
      { id: 'flip', icon: 'flip', label: 'flip', onClick: () => setFlipped((f) => !f) },
      { id: 'result', icon: 'trophy', label: 'actResult', onClick: () => { skipMateReveal(); setReviewPly(null); setResultDismissed(false); } },
      { id: 'again', icon: 'restart', label: 'actAgain', primary: true, onClick: () => startGame(config) },
      { id: 'menu', icon: 'menu', label: 'actMenu', onClick: () => setDialog('menu') },
    ]
    : humanColor
      ? [   // kompyuterga qarshi: Orqaga (2 yarim yurish) va Maslahat; Durang taklifi yo'q (kompyuter rozi bo'lmaydi)
        { id: 'undo', icon: 'undo', label: 'undo', disabled: !canUndo, onClick: () => undoPlies(2) },
        { id: 'hint', icon: 'bulb', label: 'actHint', disabled: !canHint, busy: hinting, onClick: requestHint },
        { id: 'flip', icon: 'flip', label: 'flip', onClick: () => setFlipped((f) => !f) },
        { id: 'resign', icon: 'resign', label: 'actResign', disabled: paused, onClick: () => setDialog('resign') },
        { id: 'menu', icon: 'menu', label: 'actMenu', onClick: () => setDialog('menu') },
      ]
      : [
        { id: 'undo', icon: 'undo', label: 'undo', disabled: !view.moves.length || paused, onClick: () => undoPlies(1) },
        { id: 'flip', icon: 'flip', label: 'flip', onClick: () => setFlipped((f) => !f) },
        { id: 'draw', icon: 'draw', label: 'actDraw', disabled: paused, onClick: () => setDialog('draw') },
        { id: 'resign', icon: 'resign', label: 'actResign', disabled: paused, onClick: () => setDialog('resign') },
        { id: 'menu', icon: 'menu', label: 'actMenu', onClick: () => setDialog('menu') },
      ];

  // Keng maket: Menyu yuqori panelga ko'chadi, o'rniga "3D / 2D" tugmasi
  const wideActions = [
    { id: 'view', text: '3D / 2D', icon: 'layers', violet: pieceStyle === '3d', pressed: pieceStyle === '3d', onClick: () => setPieceStyle((v) => (v === '3d' ? '2d' : '3d')) },
    ...actions.filter((a) => a.id !== 'menu'),
  ];

  const board = sq > 0 && (
    <Board
      lang={lang}
      view={boardView}
      flipped={flipped}
      sq={sq}
      themeId={themeId}
      pieceStyle={pieceStyle}
      interactive={!view.over && !paused && !hinting && (!humanColor || view.turn === humanColor)}
      motion={preferences.motion}
      checkmateReveal={matePending && !dialog && !profileOpen}
      frame={boardFrame}
      movesFrom={movesFrom}
      onMove={onMove}
      hint={hint}
    />
  );

  const liveText = view.over ? (view.reason === 'checkmate' ? `${t(lang, 'reasonCheckmate')}. ${t(lang, 'gameOver')}. ${t(lang, view.result === '1-0' ? 'whiteWins' : 'blackWins')}. ${t(lang, 'mateExplanation')}` : '') : `${t(lang, 'turnOf', { side: colorName(lang, view.turn) })}${view.inCheck ? `. ${t(lang, 'check')}` : ''}`;
  const rootStyle = { ...themeVars(themeId, uiTheme), '--col': `${boardPx}px`, '--board-px': `${boardPx}px`, '--app-height': `${root.h || 800}px` };

  const histText = (h) => {
    const base = h.outcome === 'aborted' ? t(lang, 'aborted') : h.outcome === 'success' ? t(lang, 'youWin') : h.outcome === 'failure' ? t(lang, 'compWins') : h.result === '1-0' ? t(lang, 'whiteWins') : h.result === '0-1' ? t(lang, 'blackWins') : t(lang, 'draw');
    return `${base} · ${t(lang, 'movesCount')}: ${h.moves}`;
  };
  const pendingAll = unconfirmed(history, saveState).map((h) => ({ ...h, text: histText(h) }));
  const retry = (id) => { if (cb.current.onRetrySave) cb.current.onRetrySave(id); };
  const currentId = final ? final.attemptId : null;
  const pendingOthers = pendingAll.filter((p) => p.attemptId !== currentId);

  const showOver = screen === 'game' && view.over && !matePending && !resultDismissed && !dialog && !profileOpen;
  // Urinish boshlanishi saqlanmagan bo'lsa (natija hali yuborilmagan bo'lsa ham) — o'yin davomida ko'rinadi (guide §7)
  const liveAttempt = attemptRef.current;
  const startSave = screen === 'game' && liveAttempt.active ? describeSave(saveState, liveAttempt.id) : null;

  return (
    <PieceCollectionContext.Provider value={collection}>
    <PieceStyleContext.Provider value={pieceStyle}>
    <div
      ref={rootRef}
      className={`chess-app ${wide ? 'ch-wide' : 'ch-tall'} ${compact ? 'ch-compact' : ''} ${uiTheme === 'dark' ? 'is-dark' : ''} ${collection==='origins'?'':'ch-custom-pieces'} ${preferences.motion?'':'ch-no-motion'} ${preferences.coordinates?'':'ch-no-coordinates'} ${preferences.legalHints?'':'ch-no-markers'}`}
      style={rootStyle}
      onPointerDown={() => { if (soundRef.current) soundRef.current.unlock(); }}
      onKeyDown={() => { if (soundRef.current) soundRef.current.unlock(); }}
    >
      <style>{CSS}</style>
      <div className={`ch-bg ${screen === 'game' ? 'is-game' : ''}`} aria-hidden="true">
        <img className="ch-bg-piece p1" src={PIECE_IMG.wn} alt="" draggable={false} />
        <img className="ch-bg-piece p2" src={PIECE_IMG.bq} alt="" draggable={false} />
        <img className="ch-bg-piece p3" src={PIECE_IMG.wr} alt="" draggable={false} />
      </div>

      {profileOpen ? (
        <ProfileScreen lang={lang} collection={collection} onCollection={setCollection} themeId={themeId} onTheme={setThemeId}
          uiTheme={uiTheme} onUiTheme={setUiTheme} pieceStyle={pieceStyle} onPieceStyle={setPieceStyle}
          sound={soundOn} onSound={setSoundOn} preferences={preferences} onPreferences={setPreferences}
          identity={identity} onIdentity={setIdentity}
          onReset={resetPersonalization} onBack={closeProfile} compact={root.w < 900} />
      ) : screen === 'setup' ? (
        <SetupScreen
          lang={lang}
          config={config}
          onConfig={(patch) => setConfig((c) => ({ ...c, ...patch }))}
          onStart={() => startGame(config)}
          onExit={() => { if (cb.current.onExit) cb.current.onExit(); }}
          pending={pendingAll}
          onRetry={retry}
          onHelp={() => setDialog('help')}
          onSettings={() => setDialog('settings')}
          onProfile={openProfile}
          identity={identity}
          wide={wide}
          short={root.h > 0 && root.h < (wide ? 660 : 600)}
          sound={soundOn}
          onSound={setSoundOn}
          dark={uiTheme === 'dark'}
          onTheme={setUiTheme}
          pieceStyle={pieceStyle}
          onPieceStyle={setPieceStyle}
        />
      ) : (
        <div className="ch-stage">
          {wide ? (
            <>
              {showBar && (
                <GameBar
                  lang={lang}
                  modeLabel={modeLabel}
                  sound={soundOn}
                  onSound={setSoundOn}
                  dark={uiTheme === 'dark'}
                  onTheme={setUiTheme}
                  onMenu={() => setDialog('menu')}
                  onProfile={openProfile}
                  identity={identity}
                />
              )}
              <div className="ch-body" style={{ width: bodyW }}>
                <div className="ch-main">
                  <div className="ch-slot" ref={slotRef}>
                    <MaterialBar lang={lang} share={share} diff={summary.diff} vertical flipped={flipped} />
                    {board}
                  </div>
                </div>
                <aside className="ch-side" style={{ width: sideW }}>
                  {card(topColor)}
                  <MoveList lang={lang} sans={sans} variant="list" current={shownPly} onSelect={inReview ? setReviewPly : undefined} />
                  {card(bottomColor)}
                  <ActionBar lang={lang} actions={showBar ? wideActions : actions} />
                </aside>
              </div>
            </>
          ) : (
            <div className="ch-main">
              {root.h >= 700 && <div className="ch-col"><Coach pose={coach.pose} text={coachText} tone={coach.tone} /></div>}
              <div className="ch-col">{card(topColor)}</div>
              <div className="ch-col"><MaterialBar lang={lang} share={share} diff={summary.diff} flipped={flipped} /></div>
              <div className="ch-slot" ref={slotRef}>{board}</div>
              <div className="ch-col">{card(bottomColor)}</div>
              {!compact && <div className="ch-col"><MoveList lang={lang} sans={sans} variant="strip" current={shownPly} onSelect={inReview ? setReviewPly : undefined} /></div>}
              <div className="ch-col"><ActionBar lang={lang} actions={actions} /></div>
            </div>
          )}
        </div>
      )}

      <div className="ch-sr" role="status" aria-live="polite">{screen === 'game' ? liveText : ''}</div>

      {screen === 'setup' && dialog === 'help' && <HelpDialog lang={lang} onClose={() => setDialog(null)} />}
      {screen === 'setup' && dialog === 'settings' && (
        <MenuDialog lang={lang} inGame={false} themeId={themeId} onTheme={setThemeId} uiTheme={uiTheme} onUiTheme={setUiTheme} pieceStyle={pieceStyle} onPieceStyle={setPieceStyle} sound={soundOn} onSound={setSoundOn} onClose={() => setDialog(null)} onProfile={openProfile} />
      )}
      {startSave && startSave.startError && (
        <div className="ch-toast"><SaveChip lang={lang} save={startSave} onRetry={() => retry(liveAttempt.id)} /></div>
      )}
      {screen === 'game' && dialog === 'menu' && (
        <MenuDialog
          lang={lang}
          themeId={themeId}
          onTheme={setThemeId}
          uiTheme={uiTheme}
          onUiTheme={setUiTheme}
          pieceStyle={pieceStyle}
          onPieceStyle={setPieceStyle}
          sound={soundOn}
          onSound={setSoundOn}
          onMainMenu={() => { setDialog(null); leave('menu'); }}
          onExit={() => { setDialog(null); leave('exit'); }}
          onClose={() => setDialog(null)}
          onProfile={openProfile}
        />
      )}
      {screen === 'game' && dialog === 'resign' && humanColor && (
        <ConfirmDialog
          lang={lang}
          title={t(lang, 'resignYouTitle')}
          body={t(lang, 'resignYouBody')}
          confirmLabel={t(lang, 'actResign')}
          onConfirm={() => { setDialog(null); const r = resignResult(humanColor); endGame(r.result, r.reason); }}
          onCancel={() => setDialog(null)}
        />
      )}
      {screen === 'game' && dialog === 'resign' && !humanColor && (
        <ResignDialog
          lang={lang}
          names={{ w: nameOf('w'), b: nameOf('b') }}
          onPick={(c) => { setDialog(null); const r = resignResult(c); endGame(r.result, r.reason); }}
          onCancel={() => setDialog(null)}
        />
      )}
      {screen === 'game' && dialog === 'draw' && (
        <ConfirmDialog
          lang={lang}
          title={t(lang, 'drawTitle')}
          body={t(lang, 'drawBody')}
          confirmLabel={t(lang, 'drawConfirm')}
          onConfirm={() => { setDialog(null); const r = agreedDrawResult(); endGame(r.result, r.reason); }}
          onCancel={() => setDialog(null)}
        />
      )}
      {(dialog === 'leave-exit' || dialog === 'leave-menu') && (
        <ConfirmDialog
          lang={lang}
          title={t(lang, 'leaveTitle')}
          body={t(lang, 'leaveBody')}
          confirmLabel={t(lang, 'leaveConfirm')}
          onConfirm={() => confirmLeave(dialog === 'leave-exit' ? 'exit' : 'menu')}
          onCancel={() => setDialog(null)}
        />
      )}
      {showOver && (
        <GameOverDialog
          lang={lang}
          result={view.result}
          reason={view.reason}
          title={humanColor ? (view.result === '1/2-1/2' ? t(lang, 'draw') : t(lang, view.result === (humanColor === 'w' ? '1-0' : '0-1') ? 'youWin' : 'compWins')) : undefined}
          trophy={humanColor ? view.result === (humanColor === 'w' ? '1-0' : '0-1') : undefined}
          moves={view.moves.length}
          seconds={final ? final.seconds : 0}
          save={final ? describeSave(saveState, final.attemptId) : null}
          onRetry={final ? () => retry(final.attemptId) : null}
          others={pendingOthers}
          onRetryOther={retry}
          onPlayAgain={() => startGame(config)}
          onViewBoard={() => setResultDismissed(true)}
          onMainMenu={() => leave('menu')}
        />
      )}
      {screen === 'game' && paused && !profileOpen && <PauseOverlay lang={lang} onResume={resumeGame} />}
    </div>
    </PieceStyleContext.Provider>
    </PieceCollectionContext.Provider>
  );
}
