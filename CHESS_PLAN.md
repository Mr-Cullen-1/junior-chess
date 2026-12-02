# Chess for Game Lab — ish rejasi (bitta fayl)

Bu fayl VS Code dagi Claude Code sessiyasi uchun. Papkangizga `CHESS_PLAN.md` nomi bilan qo'ying va sessiyada birinchi prompt sifatida **E-bo'limdagi "0. Boshlash"** ni yuboring.

> **Muhim:** `GameLab-AUTHOR-GUIDE.md` — LMS ning **qabul qilish kontrakti**. Shu reja va kontrakt o'rtasida ziddiyat bo'lsa, **kontrakt ustun**. Reja 2026-12-02 da kontraktga moslab qayta yozilgan (Web Worker yo'q, manifest, urinishlar modeli, soat siyosati).

Mundarija: **A** loyiha qoidalari · **B** reja · **C** Game Lab shartnomasi (to'ldirilgan) · **D** scaffold fayllari · **E** bosqich promptlari · **F** to'liq talablar (spec)

---

## A. Loyiha qoidalari (sessiya buni `CLAUDE.md` ga ko'chiradi)

**Maqsad:** Junior Game Lab uchun shaxmat: **PvP (local duel)** va **PvPC (Easy/Normal/Hard)**. To'liq talablar F bo'limda.

### LMS kontrakti
- `GameLab-AUTHOR-GUIDE.md` — LMS qabul qilish kontrakti (`contractVersion: 1`, React 18.3.1). Loyihada `docs/GameLab-AUTHOR-GUIDE.md` sifatida turadi. Shubha bo'lsa — shu fayl hal qiladi.
- Har bosqich oxirida `npm run check` (dist/chess.jsx ni kontrakt bo'yicha tekshiradi) yashil bo'lishi shart.

### Yakuniy natija — BITTA `.jsx` fayl
- Game Lab o'yinni JSX formatida qabul qiladi. Ishlash paytida kod `src/` da modullarga bo'lingan; `npm run build` uni **`dist/chess.jsx`** ga yig'adi (esbuild, `jsx: 'preserve'`, `react` external, so'ng post-process).
- `dist/chess.jsx` talablari: birinchi qator `// @junior-gamecenter v1`; literal `export const gameCenterManifest = {...}`; `export default` — `Game` komponenti (props: `context, lang, content, progress, saveState, onAttemptStart, onAttemptEnd, onRetrySave, onExit, onEvent`). Manifest `src/ui/Game.jsx` ichida literal yoziladi (funksiya chaqiruvi, spread, `Object.freeze`, hisoblanadigan kalit yo'q).
- **Tashqi fayl yo'q:** dona rasmlari inline SVG/Unicode, ovozlar Web Audio (OscillatorNode) bilan sintez. `@font-face` yo'q, faqat tizim shriftlari.
- **Tashqi kutubxona yo'q** (chess.js ishlatilmaydi). Yagona ruxsat etilgan import — `react` (`react-dom`, npm paket, lokal fayl, URL — mumkin emas).
- Hajm chegarasi: 10 MiB (amalda bir necha yuz KB bo'lishi kerak).
- Level/puzzle ko'p bo'lsa — JSON (`Game.json`, `content` prop orqali), o'yin kodi JSX da qoladi (v2). Hozir JSON kerak emas.
- Muqova: (cover) alohida rasm sifatida CRM orqali yuklanadi, manifestga qo'shilmaydi.

### Arxitektura qoidalari
1. `src/engine/` va `src/ai/` — sof JS, React/DOM importi yo'q. UI faqat engine API sini chaqiradi.
2. Engine tashqi API si algebraik kataklar ('e2') bilan ishlaydi; ichki ko'rinish (0x88 massiv) tashqariga chiqmaydi.
3. **Web Worker yo'q** (runtime'da ruxsat etilmagan). AI asosiy oqimda, **bo'laklab (time-sliced)** hisoblanadi:
   - `src/ai/search.js` ikki API beradi: `bestMove(pos, level)` — sinxron (testlar va `scripts/selfplay.mjs` uchun) va `createSearch(pos, level)` → `.step()` — bitta ildiz yurishini (yoki ≤ ~25 ms bo'lak) hisoblab `{ done, move?, progress }` qaytaradi.
   - UI `step()` ni `setTimeout(0)` yoki `MessageChannel` bilan qayta-qayta chaqiradi, oralig'ida brauzer chizadi. Rekursiya ichida to'xtab bo'lmaydi, shuning uchun bo'laklash ildiz yurishlari (va iterative deepening chuqurliklari) bo'yicha.
   - Har `step()` uzunligi chegaralanadi (tugun hisoblagichi + vaqt tekshiruvi). "O'ylamoqda…" animatsiyasi faqat CSS `transform`/`opacity` bilan (asosiy oqim band bo'lsa ham silliq).
4. Bitboard yo'q (BigInt sekin). 0x88 yoki 64-element massiv.
5. Hamma UI matnlari `i18n` obyektidan (uz / ru / en). Faol til — platformaning `lang` propi (`uz|ru|en`); o'yin ichidagi til tanlagich ixtiyoriy va `lang` o'zgarsa unga ergashadi. Kodda qattiq yozilgan matn yo'q. Instruksiya, xato va saqlash holati matnlari ham 3 tilda.
6. Mobil birinchi: 360px da ishlaydi; kataklar kamida 40px, tugmalar kamida 44px. Hamma asosiy amal touch bilan; PC da klaviatura/mouse va ko'rinadigan fokus.
7. CSS faqat o'z ildizi ichida (`.chess-app`); `html`, `body`, `#root`, `button`, `*` uchun global qoida yo'q. Ildiz `width:100%; height:100%; min-height:0`. Asosiy sahna skrollsiz sig'adi (o'lcham ref/`ResizeObserver` bilan o'lchanadi); uzun matn faqat ichki ramkada skroll qiladi. LMS sarlavhasi/vidjetlari qo'shilmaydi; o'yin ichida chiqish tugmasi (`onExit`) bor.
8. **Saqlash yo'q:** `localStorage`, `sessionStorage`, IndexedDB, `fetch` ishlatilmaydi. Natija/progress platformaniki (faqat callback lar orqali). Sozlamalar (ovoz, mavzu) faqat sessiya ichida (React state).
9. **Vkladka yashirinsa** (`visibilitychange`) soat va AI to'xtaydi; qaytganda "Davom etish" bosilguncha yoki qaytgandan keyin darhol vaqt yo'qotilmaydi (qaytishda mag'lubiyat bo'lmasin). Faol vaqt (`durationSeconds`) pauzani o'z ichiga olmaydi.
10. Komponent ichida: `lang`, `progress`, `saveState`, callback havolalari yangilansa partiya **qayta boshlanmaydi** (ularni `ref` orqali o'qi). `onAttemptEnd` unmount/cleanup da yuborilmaydi. Unmount da rAF, taymer, listener, audio tozalanadi.

### Urinish (attempt) modeli — LMS ga natija shunday qaytadi
| Voqea | Nima qilinadi |
|---|---|
| "O'yinni boshlash" (Setup dan) | Yangi `crypto.randomUUID()`; `onAttemptStart({ attemptId, modeId, levelId: null, startedAt })`. `modeId` = `pvp` \| `easy` \| `normal` \| `hard`. `levelId` doim `null` (yozilishi shart). Bir vaqtda bitta tugallanmagan urinish. |
| O'yin tugadi (mot, pat, durang, vaqt, taslim) | `onAttemptEnd(...)` **roppa-rosa bir marta** (`ref` bilan himoya; Game Over modali ikki marta yuborilmasin). Yuboriladigan maydonlar: `attemptId, outcome, reason?, endedAt, durationSeconds, metrics, data`. Boshqa maydon (`levelId`, `modeId`, `gameId`, ...) yo'q. |
| `outcome` xaritasi | PvPC: o'yinchi yutdi → `success`; yutqazdi (mot / vaqt / taslim) → `failure`; durang → `finished`. PvP: `finished` (g'olib `data` da). |
| `reason` | `checkmate`, `stalemate`, `insufficient`, `fifty`, `repetition`, `timeout`, `resign`, `agreed_draw` |
| Chiqish (`onExit`) | Faol urinish bo'lsa: avval `aborted` + `reason: 'player_exit'` + hozirgacha bo'lgan ko'rsatkichlar, keyin `onExit()`. Urinish allaqachon tugagan bo'lsa — faqat `onExit()`. |
| "Qayta o'ynash" | Yangi UUID (yangi urinish). "Taxtani ko'rish" — yangi urinish emas. |
| `durationSeconds` | Faol soniyalar (vkladka yashirin/pauza kirmaydi). |
| `metrics` | `{ moves }` — qilingan yarim yurishlar soni (butun, ≥ 0). Manifestda e'lon qilingan. |
| `data` | `{ result, reason, playerColor, timeControl, san }` (JSON, < 1 MiB). |
| Saqlash holati | `saveState.attempts[attemptId]` bo'yicha `start`/`end` statuslari ko'rsatiladi: `queued`/`saving` ≠ "Saqlandi"; `error` → xato + "Qayta yuborish" → `onRetrySave(attemptId)` (shu UUID, shu natija). Boshlash xatosi ham ko'rsatiladi. Yangi o'yin boshlanganda eski tasdiqlanmagan natijalar alohida ro'yxatda statuslari bilan qoladi. |
| Rekord | v1 da `bestResult: null`. Keyin qo'shilsa — ko'rsatkich/qoida ma'nosi o'zgargani uchun `scoreVersion` oshiriladi (eskisini qayta ishlatib bo'lmaydi). |

### Engine API shartnomasi (`tests/perft.test.js` shunga yozilgan)
`src/engine/position.js` ichida `Position` klassi:
```js
Position.fromFen(fen)     // fen berilmasa boshlang'ich pozitsiya
pos.toFen()
pos.turn                  // 'w' | 'b'
pos.legalMoves()          // [{ from:'e2', to:'e4', promotion?:'q'|'r'|'b'|'n', flags, san }]
pos.makeMove(move)        // holatni o'zgartiradi, history ga yozadi
pos.unmakeMove()
pos.inCheck()
pos.status()              // { over, result:'1-0'|'0-1'|'1/2-1/2'|null, reason:'checkmate'|'stalemate'|'insufficient'|'fifty'|'repetition'|null }
pos.hasMatingMaterial(color)  // timeout qoidasi uchun (4-bosqich)
pos.perft(depth)          // faqat test uchun, tez bo'lishi kerak
```

### Buyruqlar
```powershell
npm install
npm test          # node --test (perft va qoida testlari)
npm run build     # dist/chess.jsx (+ post-process)
npm run check     # dist/chess.jsx ni LMS kontrakti bo'yicha tekshirish
npm run dev       # build --watch
```

### Ish tartibi
- Bosqichlarni B bo'limdagi tartibda bajar. Har bosqich oxirida `npm test`, `npm run build` va `npm run check` yashil.
- **1-bosqichda perft o'tmaguncha UI yozilmaydi.** Engine xatosini keyin topish eng qimmat.
- Yangi qoida yoki xato topilsa — avval test, keyin tuzatish.
- `npm run build` oxirida `dist/chess.jsx` hajmi chiqadi (chegara 10 MiB).
- `npm run check` yiqilsa — kontrakt buzilgan: birinchi shuni tuzat, funksiya qo'shma.
- v1 ga kirmaydi: Online duel, katta debyut bazasi, puzzle rejimi, `bestResult` (rekord).

---

## B. Reja (v1) — taxminan 2–3 hafta

### 0. Kontrakt va scaffold (0.5 kun)
Qo'llanmadan C jadvali to'ldirilgan. Qolgan ochiq narsalar: (a) avto-ijro uchun audio qoidasi, (b) `ageRange`, (c) CRM da `kind: 'mixed'` + `levelIds: []` qabul qilinishi (agar rad etilsa `kind: 'free'`), (d) `BridgeMaster-GameLab.jsx` namunasini `docs/samples/` ga olish.
- [ ] C jadvali to'ldirildi, qo'llanma `docs/` ga ko'chirildi
- [ ] Scaffold ishga tushdi: `npm run build` + `npm run check` yashil
- [ ] Stub `dist/chess.jsx` CRM preview da (https://qa-newcrm.junior-it.uz/gamelab) yuklanadi va `mixed` rad etilmaydi

### 1. Engine yadrosi (2–3 kun)
`src/engine/board.js`, `movegen.js`, `position.js`: FEN parse/serialize, psevdo-legal → legal, makeMove/unmakeMove.
- [x] Perft boshlang'ich pozitsiya: 20 / 400 / 8902 / 197281
- [x] Kiwipete 48 / 2039 / 97862, Position 3, 4, 5 testlari o'tadi (+ Position 6 va 4-pozitsiyaning ko'zgudagi aksi)
- [x] perft(4) boshlang'ich pozitsiyada 1 soniyadan kam (~45–85 ms; chuqur `PERFT_DEEP=1` rejimi ham yashil, startpos depth 5 ≈ 0.7 s)

### 2. Maxsus qoidalar va tugash (1–2 kun)
Rokirovka, en passant, promotion (4 variant), mot, pat, yetarsiz material, 50 yurish, 3 marta takrorlanish (Zobrist), `san` (Nf3, exd5, O-O, e8=Q+, Qh4#).
- [x] Har qoidaga kamida 3 ta test (mot 4, pat 3, yetarsiz material 4, 50 yurish 3, takrorlanish 5, xesh 3, rokirovka/en passant/promotion 1-bosqich testlarida)
- [x] Mot/pat/durang pozitsiyalar to'plami (`tests/rules.test.js`; tasodifiy o'yinlarda status izchilligi ham tekshiriladi)
- [x] SAN noaniqlik testlari (Nbd2/Nfd2, R1a3/R5a3, Qa1c3/Q3c3/Qcc3, pin bo'lgan dona) + tasodifiy o'yinlarda SAN xossalari

### 3. Board UI, PvP local (2–3 kun)
`Board.jsx`, `MoveList.jsx`, `PromotionPicker.jsx`, `Hud.jsx`. Click-to-move + drag&drop, legal nuqtalar, urish halqasi, oxirgi yurish sariq, shoh ostida qizil glow, promotion overlay (ustun ustida), SAN tarixi, Undo. Ildiz `.chess-app`, `100%×100%`, skrollsiz.
- [x] 360px va 1280px da ishlaydi (skrollsiz, ildiz konteynerga sig'adi) — `npm run test:ui` 9 xil o'lchamda (360×560 dan 1920×1080 gacha) tekshiradi
- [x] Mot gacha to'liq o'yin o'ynab ko'rildi — avtomatik (ahmoq mati, 3 marta takrorlanish, promotion) + qo'lda skrinshotlar
- [x] Koordinatalar (a–h, 1–8) kataklar burchagida
- [x] Touch bilan hamma amal bajariladi (hover/o'ng tugma kerak emas) — touch emulyatsiyasida tap va drag tekshirilgan; **real telefonda hali sinalmagan**

### 4. Soat, PvP sozlamalari va urinish hayotiy sikli (1–1.5 kun)
Bullet 1+0, Blitz 3+2 / 5+0, Rapid 10+0, Cheksiz. Auto-Flip. Timeout: raqibda mot materiali bo'lsa mag'lubiyat, bo'lmasa durang. **Vkladka yashirinsa soat to'xtaydi** (A.9). `onAttemptStart/End` shu bosqichda ulanadi (A dagi urinish modeli).
- [x] Soat `performance.now` bilan aniq; vkladka yashirinsa to'xtaydi, qaytganda darhol timeout bo'lmaydi — `src/ui/clock.js` (sof, `tests/clock.test.js`), UI: `test:ui` (pauza + 10 daqiqa fon)
- [x] Timeout testlari — `tests/attempt.test.js` (`timeoutResult`: mot materiali bor/yo'q) + `test:ui` (1+0 soat tugashi)
- [x] Bir o'yin = bir urinish; `onAttemptEnd` bir marta (ikki marta bosish/qayta chizish dublikat bermaydi) — `Attempt.end()` guard (unit) + `test:ui` (modal qayta ochish, flip, lang o'zgarishi)
- [x] Chiqish: faol urinishda `aborted` + `player_exit`, keyin `onExit` — tartib `test:ui` da tekshiriladi (`start, end, exit`)
- Qo'shimcha: Draw (kelishilgan durang) va Resign (taslim) tugmalari, saqlash holati chipi (`describeSave`), eski tasdiqlanmagan natijalar ro'yxati. Pastki panel: Orqaga · Burish · Durang · Taslim · Menyu (Sozlamalar/Yangi o'yin/Chiqish — Menyu ichida).

### 5. AI Easy → Normal (2 kun)
`eval.js` (material, PST), `search.js` (minimax → alpha-beta + capture ordering; `bestMove` va `createSearch().step()`), `levels.js`. Worker yo'q (A.3).
- [x] UI qotmaydi: `step()` bo'laklari qisqa, orasida brauzer chizadi — `selfplay.mjs`: eng uzun step ~27 ms (sliceMs 25); brauzerda `test:ui`: Normal o'ylayotganda rAF oralig'i < 150 ms. Tepa 3 qatlam aniq stekda (`splitPlies`), pauzada pozitsiya asl holatga qaytariladi
- [x] `bestMove` va `createSearch` bir xil yurish beradi (bir xil seed/tasodifiysiz rejimda) — `tests/ai.test.js` (ikkala daraja, bir nechta pozitsiya, har xil `sliceMs`/`splitPlies`)
- [x] Easy ba'zida xato qiladi, lekin 1 yurishlik motni ko'radi — xato ulushi ~19% (testda 8–35%), mot-in-1 hatto "xato" tasodifida ham topiladi
- [x] Normal Easy ni 10 o'yinda kamida 8 marta yutadi (AI vs AI skript) — 4 xil seed × 10 o'yin = **40/40** (`node scripts/selfplay.mjs normal easy 10 --seed N`)
- Qo'shimcha (UI): PvPC rejimi — sozlash ekranida rejim tanlagich, daraja (Easy/Normal), rang (Oq/Tasodifiy/Qora — 7-bosqichdagi rang tanlash shu yerda qilindi), "O'ylamoqda…" belgisi, taslim; `modeId` = daraja, `outcome` success/failure/finished; pauzada qidiruv to'xtaydi. Undo/Hint — 7-bosqichda, Hard — 6-bosqichda.

### 6. AI Hard (2–3 kun)
Iterative deepening, quiescence, MVV-LVA, transposition table, vaqt limiti (1–2.5 s), `book.js` (20–30 qator), "O'ylamoqda…" indikatori. Iterative deepening chuqurliklar orasida `step()` chegarasi bilan bo'linadi.
- [x] Hard Normal ni 10 o'yinda kamida 8 marta yutadi — to'liq 2 s limit bilan **10/10** (`node scripts/selfplay.mjs hard normal 10 --seed 11`); 500 ms limitda ham 10/10
- [x] Mobilda javob 3 s dan oshmaydi; bitta `step()` ~50 ms dan oshmaydi — javob vaqti wall-clock bo'yicha `timeMs` (2 s) + `delay` (0.7–1.2 s, ichida) bilan cheklangan; o'lchangan: eng uzun yurish 2000.9 ms, step o'rtacha 24.7 ms, p99 ~26 ms (`unitDepth: 1`); selfplay da 348 yurish ichida bitta 77 ms lik chiqish bor. **Real telefonda o'lchanmagan** (emulyatsiya/desktop)
- [x] Mot-in-2 pozitsiyalarni topadi — `tests/hard.test.js`: tasodifiy K+Q(+R) vs K pozitsiyalarida (mot-in-2 bor, mot-in-1 yo'q) to'liq qidiruv bilan tekshiriladi; 12/12 va 8/8
- Tarkibi: iterative deepening (1..6), vaqt limiti, transposition table, killer/history + MVV-LVA, quiescence (delta kesish), `full` baho (piyoda tuzilishi, fil juftligi, rux ustunlari), debyut kitobi (16 chiziq, ~130 pozitsiya, xesh bo'yicha). Easy/Normal/Hard bitta kod yo'lida (`begin/next/apply/end`).

### 7. Hint, rang tanlash, Undo (1 kun)
Oq / Qora / Tasodifiy. Undo = 2 yarim yurish. Hint = strelka (`createSearch` orqali).
- [x] AI o'ylayotganda Undo/Hint bloklanadi — tugmalar o'chiq (`disabled`), `test:ui` da tekshirilgan; maslahat hisoblanayotganda taxta ham qotadi (qidiruv pozitsiyani o'zgartirmasin)
- [x] Rang tanlash (Oq / Qora / Tasodifiy) — 5-bosqichda qo'shilgan
- [x] Undo = 2 yarim yurish (kompyuterniki + o'zimiznikini), soat qaytariladi; qora o'ynaganda kompyuterning ochilish yurishi qaytarilmaydi
- [x] Hint = strelka (`createSearch` Hard, 0.8 s), legal yurish, 3 s dan keyin yoki yurishda o'chadi; pauza/chiqishda bekor qilinadi. Undo/Hint hamma darajada ishlaydi (faqat PvPC; PvP da Undo 1 yarim yurish, Hint yo'q)

### 8. Polish va saqlash holati (2 kun)
Web Audio tovushlari (foydalanuvchi harakatidan keyin yoqiladi, o'chirib qo'yish mumkin, ovoz ishlamasa o'yin to'xtamaydi), animatsiya 150–200 ms, Game Over modali (Qayta o'ynash / Taxtani ko'rish / Bosh menyu), **saveState ko'rsatish** (`queued`/`saving`/`error`, `onRetrySave`, eski tasdiqlanmagan natijalar ro'yxati), `lang` ga ergashish, instruksiya.
- [x] Barcha matnlar uz/ru/en (instruksiya, xato, saqlash holati ham) — `tests/i18n.test.js` kalit va o'rin belgilari tengligini tekshiradi; yo'riqnoma dialogi 3 tilda (`test:ui`)
- [x] `queued`/`saving`/`error` hech qachon "Saqlandi" deb ko'rinmaydi — `describeSave` unit testlari + brauzerda (error, queued); boshlash xatosi o'yin davomida ham ko'rinadi (toast) va "Qayta yuborish" ishlaydi
- [x] `lang`/`saveState` o'zgarganda partiya qayta boshlanmaydi — `test:ui` (til almashishi partiyani va urinishni saqlaydi; mock host saveState ni doim yangilaydi)
- [x] Hajm chegarasidan oshmaydi, `npm run check` yashil — 352 KB (byudjet 1.5 MB, chegara 10 MiB); `check` endi tashqi URL va byudjetni ham tekshiradi
- Qo'shimcha (8-bosqichda qilindi): Web Audio tovushlari (yurish, urish, rokirovka, shoh, g'alaba/mag'lubiyat/durang; birinchi bosishda yoqiladi, Menyu/Sozlamalardan o'chadi, AudioContext buzuq bo'lsa o'yin ishlaydi, unmount da yopiladi); yurish animatsiyasi 170 ms (rokirovkada rux ham; sudrash va reduced-motion da yo'q); mascot (sozlash: wave, AI kartasi: idle/think, natija oynasi: success/retry/explain, yo'riqnoma: explain) va logo; yo'riqnoma dialogi; Sozlamalar (ovoz + mavzu) sozlash ekranida; taxtani ko'rish (Oldin/Keyin, yurishlar ro'yxatidan sakrash)

### 9. Topshirish paketi va LMS tekshiruvi (0.5–1 kun)
Qo'llanma 2, 10, 11 bo'limlari bo'yicha.
Paket: `handoff/` (`npm run handoff` JSX ni yig'ib tekshiradi va nusxalaydi).
- [x] `dist/chess.jsx` (nomi erkin, kengaytma `.jsx`) — `handoff/Chess-GameLab.jsx`; `test:dist` classic va automatic JSX runtime bilan ishga tushirib tekshiradi
- [x] Muqova (16:9, PNG/JPG/WebP, ≤ 5 MiB) — `handoff/cover.png` (1600×900, ~400 KB; `npm run cover`); CRM orqali **siz yuklaysiz**
- [x] Tavsif UZ/RU/EN — `handoff/description.md`
- [x] Qisqa pamyatka — `handoff/memo.md` (boshqaruv, urinish chegarasi, ko'rsatkichlar, yosh, bog'liqliklar, cheklovlar, tekshiruv natijalari, litsenziyalar)
- [ ] CRM preview da tekshirildi: boshqaruv, instruksiya, tugash/qayta o'ynash, xatolar — **sizning tomoningizdan** (`handoff/manual-test.md`, A bo'limi)
- [x] Qo'llanma 11-bo'lim chek-listi bandma-band tekshirildi — `handoff/checklist.md` (avtomatik tekshirilganlari belgilangan; qolganlari [ ] / [~])
- [x] Real qurilmada tekshirilmagan bo'lsa pamyatkada shunday deb yoziladi — `memo.md` "Bilinadigan cheklovlar" 1–2-band; real telefon sinovi — `manual-test.md` B bo'limi (**bajarilmagan**)

### v2 (keyin)
Puzzle/dars rejimi (`Game.json`: `{id, fen, goal, solution[], hint}`; `kind` → `mixed`, `levelIds` to'ldiriladi), Online Duel (server kerak), rekord (`bestResult` + yangi `scoreVersion`), pawn structure va endshpil eval.

### AI darajalari konfiguratsiyasi (`src/ai/levels.js`)
```js
easy:   { depth: 2, eval: 'material', ordering: false,      blunderRate: 0.25, topN: 4, delay: [400, 600] }
normal: { depth: 3, eval: 'pst',      ordering: 'captures', blunderRate: 0.05,           delay: [500, 900] }
hard:   { maxDepth: 6, timeMs: 2000, eval: 'full', qs: true, tt: true, book: true, blunderRate: 0 }
// hamma darajada: step() bo'lagi ~25 ms (sliceMs), orasida UI ga navbat beriladi
```

---

## C. Game Lab shartnomasi (`GameLab-AUTHOR-GUIDE.md` dan to'ldirilgan)

| # | Savol | Javob |
|---|---|---|
| 1 | Komponent qanday eksport qilinadi? | `export default function Game(props)` + literal `export const gameCenterManifest` + birinchi qator `// @junior-gamecenter v1` |
| 2 | Qanday props beriladi? | `context, lang, content, progress, saveState, onAttemptStart, onAttemptEnd, onRetrySave, onExit, onEvent` (`lang` = `uz\|ru\|en`) |
| 3 | `import` ruxsat etiladimi? | Faqat `react`. `react-dom`, npm, lokal fayl, URL — yo'q |
| 4 | Boshqa kutubxonalar global beriladimi? | Yo'q. Kerak bo'lsa JSX ichiga embed + manifest `dependencies`. Bizda kerak emas |
| 5 | Maksimal fayl hajmi? | 10 MiB (JSX va JSON alohida); bitta urinish payload i ≤ 1 MiB |
| 6 | Web Worker va `Blob` URL? | **Worker runtime'da ruxsat etilmagan** → AI bo'laklab asosiy oqimda (A.3) |
| 7 | Web Audio, avto-ijro? | Qo'llanmada aniq yozilmagan. Ovoz foydalanuvchi harakatidan keyin yoqiladi, o'chirish mumkin, ishlamasa o'yin bloklanmaydi. **Ochiq: CRM preview da tekshirish** |
| 8 | `localStorage`? | Sandbox da ishonib bo'lmaydi; saqlash platformaniki. Ishlatilmaydi |
| 9 | Natija platformaga qanday qaytadi? | Faqat `onAttemptStart` / `onAttemptEnd` (A dagi urinish modeli); `fetch` yo'q; saqlash holati `saveState` da; qayta yuborish `onRetrySave(attemptId)` |
| 10 | Stil? Konteyner? | Tailwind haqida gap yo'q → o'z CSS, faqat `.chess-app` ichida. Ildiz `100%×100%`, `min-height:0`, global qoidalar yo'q |
| 11 | JSON sxemasi? | Muallif o'zi belgilaydi, `content` prop orqali (v1 da JSON yo'q) |
| 12 | Namuna o'yin? | `BridgeMaster-GameLab.jsx`; manba: https://github.com/Mr-Cullen-1/bridgeconstructor/blob/1cbf129fc4812d9b364f138239d6bd11ee26a714/delivery/gamelab/Game.jsx (`delivery/gamelab/Game.jsx`). Eski `BridgeMaster.jsx` mos emas |

Manifest qarorlari: `gameId: 'chess'` (e'lon qilingach o'zgarmaydi), `kind: 'mixed'` (zaxira: `free`), `modeIds: ['pvp','easy','normal','hard']`, `levelIds: []`, `devices: { mobile: true, desktop: true }`, `requiredCapabilities: []`, `dependencies: []`, `scoreVersion: 1`, `metrics: { moves }`, `bestResult: null`. `ageRange.min` — tasdiqlanishi kerak (hozir 7).

Javoblarga qarab: (6) Worker yo'q → `createSearch().step()` birlamchi yo'l · (7) ovoz ishlamasa vizual signalga tayanish · (5) hajm muammo emas, SVG donalarni ixcham yozish ixtiyoriy.

---

## D. Scaffold fayllari

Quyidagi fayllar sinab ko'rilgan (2026-12-02): `npm install && npm run build && npm run check` yashil, `dist/chess.jsx` birinchi qatorda marker bilan, literal `export const gameCenterManifest` va `export default Game` bilan chiqadi. Esbuild ning xom chiqishi (post-process siz) `check` dan o'tmaydi — manifest `var` bo'lib, eksport oxirgi `export { ... }` ga ko'chadi; shuning uchun `build.mjs` da post-process bor. Sessiya fayllarni ko'rsatilgan joyga yozadi.

### `package.json`
```json
{
  "name": "chess-gamelab",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "build": "node build.mjs",
    "dev": "node build.mjs --watch",
    "check": "node scripts/check-contract.mjs"
  },
  "devDependencies": {
    "esbuild": "^0.25.0"
  }
}
```

### `.gitignore`
```
node_modules
dist
```

### `build.mjs`
```js
// src/ -> dist/chess.jsx (bitta fayl). LMS kontrakti: GameLab-AUTHOR-GUIDE.md
// Worker yo'q (runtime'da Web Worker ruxsat etilmagan). Faqat `react` import qoladi.
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';

const watch = process.argv.includes('--watch');
const OUT = 'dist/chess.jsx';
const MARKER = '// @junior-gamecenter v1';

// esbuild bundle manifestni `var ...` + oxirida `export { ... }` qilib beradi.
// LMS esa literal `export const gameCenterManifest = {...}` va default export kutadi.
function fixExports(code) {
  let out = code
    .replace(/^var gameCenterManifest = /m, 'export const gameCenterManifest = ')
    .replace(/\nexport \{[^}]*\};?\s*$/, '\n');
  const m = code.match(/\bexport \{([^}]*)\}/);
  const def = m && m[1].match(/(\w+) as default/);
  if (!def) throw new Error('default export topilmadi');
  return out.trimEnd() + `\nexport default ${def[1]};\n`;
}

const postProcess = {
  name: 'gamelab-postprocess',
  setup(b) {
    b.onEnd((res) => {
      if (res.errors.length) return;
      const code = readFileSync(OUT, 'utf8');
      writeFileSync(OUT, `${MARKER}\n${fixExports(code)}`);
    });
  },
};

const options = {
  entryPoints: ['src/ui/Game.jsx'],
  outfile: OUT,
  bundle: true,
  format: 'esm',
  jsx: 'preserve',
  loader: { '.jsx': 'jsx' },
  external: ['react'],
  charset: 'utf8',
  legalComments: 'none',
  plugins: [postProcess],
  logLevel: 'info',
};

mkdirSync('dist', { recursive: true });
if (watch) {
  const ctx = await context(options);
  await ctx.watch();
  console.log('watching...');
} else {
  await build(options);
  const kb = (statSync(OUT).size / 1024).toFixed(1);
  console.log(`${OUT} = ${kb} KB (chegara: 10 MiB)`);
}
```

### `scripts/check-contract.mjs`
```js
// dist/chess.jsx ni GameLab-AUTHOR-GUIDE.md kontrakti bo'yicha tekshiradi. Xato bo'lsa exit 1.
import { readFileSync, statSync } from 'node:fs';

const FILE = process.argv[2] || 'dist/chess.jsx';
const src = readFileSync(FILE, 'utf8');
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

check(src.startsWith('// @junior-gamecenter v1\n'), "birinchi qator '// @junior-gamecenter v1' emas");
check(statSync(FILE).size < 10 * 1024 * 1024, 'hajm 10 MiB dan oshdi');

// faqat `react` import
const imports = [...src.matchAll(/^\s*import\s[^;]*?from\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
for (const i of imports) check(i === 'react', `ruxsat etilmagan import: ${i}`);
check(!/\bimport\s*\(/.test(src), 'dinamik import() ishlatilgan');
check(!/\bnew\s+Worker\b/.test(src), 'Web Worker ishlatilgan (runtime da yo`q)');
check(!/\b(localStorage|sessionStorage|indexedDB)\b/.test(src), 'localStorage/IndexedDB ishlatilgan');
check(!/\bfetch\s*\(/.test(src), 'fetch ishlatilgan');
check(!/@font-face/.test(src), '@font-face ishlatilgan');
check(!/\breact-dom\b/.test(src), 'react-dom ishlatilgan');

// default export va literal manifest
check(/^export default \w+;?\s*$/m.test(src), 'default export topilmadi');
const mm = src.match(/^export const gameCenterManifest = (\{[\s\S]*?\n\});/m);
check(!!mm, "literal 'export const gameCenterManifest = {...}' topilmadi");

if (mm) {
  let m;
  try { m = new Function(`return (${mm[1]})`)(); } catch { errors.push('manifest literal emas (hisoblanadigan ifoda bor)'); }
  if (m) {
    check(m.contractVersion === 1, 'contractVersion !== 1');
    check(/^[a-z0-9][a-z0-9-]{0,99}$/.test(m.gameId), 'gameId formati noto`g`ri');
    check(['level', 'endless', 'free', 'mixed'].includes(m.kind), 'kind noto`g`ri');
    check(['uz', 'ru', 'en'].every((l) => m.title?.[l]), 'title uz/ru/en to`liq emas');
    check(m.devices?.mobile === true, 'devices.mobile true bo`lishi shart');
    check(Array.isArray(m.modeIds) && m.modeIds.length > 0, 'modeIds bo`sh');
    check(Array.isArray(m.levelIds), 'levelIds massiv emas');
    check(m.kind !== 'level' || m.levelIds.length > 0, "kind='level' da levelIds bo`sh bo`lmasligi kerak");
    check(['endless', 'free'].includes(m.kind) ? m.levelIds.length === 0 : true, 'endless/free da levelIds [] bo`lishi kerak');
    check(Array.isArray(m.requiredCapabilities) && Array.isArray(m.dependencies), 'requiredCapabilities/dependencies massiv emas');
    check(Number.isInteger(m.scoreVersion) && m.scoreVersion > 0, 'scoreVersion musbat butun emas');
    check(m.metrics && typeof m.metrics === 'object', 'metrics yo`q');
    check('bestResult' in m, 'bestResult yo`q (null bo`lishi mumkin)');
  }
}

if (errors.length) {
  console.error('KONTRAKT XATOLARI:\n - ' + errors.join('\n - '));
  process.exit(1);
}
console.log(`kontrakt OK (${(statSync(FILE).size / 1024).toFixed(1)} KB)`);
```

### `src/ai/search.js` (stub)
```js
// AI qidiruvi. Ikki API: bestMove (sinxron, test/selfplay) va createSearch (.step(), UI uchun bo'laklab).
export function bestMove() { return null; }
export function createSearch() { return { step() { return { done: true, move: null }; } }; }
```

### `src/ui/Game.jsx` (stub)
Manifest literal bo'lishi shart (funksiya, spread, `Object.freeze`, hisoblanadigan kalit yo'q).
```jsx
import { useState } from 'react';
import { createSearch } from '../ai/search.js';

export const gameCenterManifest = {
  contractVersion: 1,
  gameId: 'chess',
  version: '1.0.0',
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

export default function Game({ lang }) {
  const [n] = useState(typeof createSearch);
  return <div className="chess-app">Chess scaffold ({lang}, {n})</div>;
}
```

### `tests/perft.test.js`
Engine hali yo'q, shuning uchun bu test boshida qizil bo'ladi — 1-bosqichning maqsadi shuni yashil qilish. Chuqur (5-daraja) tekshiruv: `$env:PERFT_DEEP=1; npm test`.
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { Position } from '../src/engine/position.js';

const CASES = [
  { name: 'startpos',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    counts: [20, 400, 8902, 197281], deep: [4865609] },
  { name: 'kiwipete',
    fen: 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
    counts: [48, 2039, 97862], deep: [4085603] },
  { name: 'position 3',
    fen: '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
    counts: [14, 191, 2812, 43238], deep: [674624] },
  { name: 'position 4',
    fen: 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',
    counts: [6, 264, 9467, 422333] },
  { name: 'position 5',
    fen: 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',
    counts: [44, 1486, 62379], deep: [2103487] },
];

for (const c of CASES) {
  const counts = process.env.PERFT_DEEP ? [...c.counts, ...(c.deep ?? [])] : c.counts;
  counts.forEach((expected, i) => {
    test(`perft ${c.name} depth ${i + 1}`, () => {
      assert.equal(Position.fromFen(c.fen).perft(i + 1), expected);
    });
  });
}
```

---

## E. Bosqich promptlari (sessiyaga ketma-ket yubor)

### 0. Boshlash
```
CHESS_PLAN.md va GameLab-AUTHOR-GUIDE.md ni to'liq o'qi (ikkinchisi — LMS qabul kontrakti, ziddiyatda u ustun). Quyidagini qil:
1. A bo'limini CLAUDE.md ga yoz (sarlavhalarni o'zgartirmay).
2. GameLab-AUTHOR-GUIDE.md ni docs/ ga ko'chir.
3. D bo'limidagi fayllarni ko'rsatilgan joylarga yoz (package.json, .gitignore, build.mjs, scripts/check-contract.mjs, src/ai/search.js, src/ui/Game.jsx, tests/perft.test.js).
4. npm install, npm run build, npm run check ni ishga tushir; dist/chess.jsx hosil bo'lganini va check yashil ekanini tasdiqla. npm test qizil bo'lishi normal (engine yo'q).
5. Git init qil va birinchi commit qil.
Boshqa hech narsa yozma. Tugagach B bo'limdagi 1-bosqichni qanday boshlashingni 5 qatorda ayt.
```

### 1. Engine yadrosi
```
B bo'limdagi 1-bosqichni bajar. src/engine/board.js, movegen.js, position.js ni yoz (0x88 yoki 64-array, CLAUDE.md dagi Position API ga mos). Maxsus qoidalar hozircha kerak emas, lekin perft testlari ularni talab qiladi (rokirovka, en passant, promotion perft da ishtirok etadi), shuning uchun ularni ham movegen ga qo'sh. Maqsad: npm test dagi barcha perft testlari yashil. Xato bo'lsa, perft "divide" yordamchisini yozib, qaysi yurishda farq borligini top. UI yozma.
```

### 2. Qoidalar va o'yin tugashi
```
B bo'limdagi 2-bosqichni bajar: status() (mot, pat, yetarsiz material, 50 yurish, 3 marta takrorlanish Zobrist hash bilan), san generatsiyasi (noaniqlik va check/mate belgilari bilan). Har bir qoida uchun kamida 3 ta test yoz (tests/rules.test.js, tests/san.test.js). Hammasi yashil bo'lsin.
```

### 3. Board UI (PvP local)
```
B bo'limdagi 3-bosqichni bajar. Faqat src/ui/ ni yoz, engine ni o'zgartirma (xato topsang, avval test yoz). Dona rasmlari inline SVG yoki Unicode. Click-to-move + drag&drop, legal kataklar, oxirgi yurish, shoh glow, promotion overlay, SAN tarixi, Undo. i18n obyektini (uz/ru/en) src/ui/i18n.js ga qo'y; faol til Game ning `lang` propidan olinadi. A.7 qoidasi: CSS faqat .chess-app ichida, ildiz 100%x100%, skrollsiz. 360px da tekshir (browser pane yoki Playwright skrinshot). Oxirida npm test, build, check.
```

### 4. Soat, PvP sozlamalari, urinishlar
```
B bo'limdagi 4-bosqichni bajar: Clock.jsx va Setup.jsx. Soat uchun performance.now ishlat; vkladka yashirinsa (visibilitychange) soat to'xtasin, qaytganda darhol timeout bo'lmasin (A.9). Timeout qoidasi: raqibda mot qilishga yetarli material bo'lsa mag'lubiyat, aks holda durang (engine da hasMatingMaterial(color), test bilan). Keyin A dagi "Urinish modeli" jadvaliga aniq mos onAttemptStart/onAttemptEnd ni ulagin: yangi UUID, onAttemptEnd ro'yxatda ref bilan bir marta, chiqishda aborted+player_exit, unmount/cleanup da yuborma. Testlar: dublikat end yo'qligi, outcome xaritasi.
```

### 5. AI Easy → Normal
```
B bo'limdagi 5-bosqichni bajar: src/ai/eval.js, search.js, levels.js. Web Worker YO'Q (LMS runtime ruxsat bermaydi): search.js bestMove(pos, level) (sinxron) va createSearch(pos, level).step() (bo'lakli, CLAUDE.md dagi A.3) beradi; UI step() ni setTimeout/MessageChannel bilan chaqiradi. Keyin scripts/selfplay.mjs yoz (bestMove bilan): ikki daraja bir-biriga qarshi N ta o'yin o'ynasin va natijani chiqarsin. Normal Easy ni 10 o'yinda kamida 8 marta yutishi kerak. step() uzunligini o'lchab chiqar.
```

### 6. AI Hard
```
B bo'limdagi 6-bosqichni bajar: iterative deepening, quiescence, MVV-LVA, transposition table, vaqt limiti, 20–30 qatorli opening book. Hammasi createSearch().step() bo'laklashiga mos bo'lsin (bitta step ~50 ms dan oshmasin). selfplay.mjs bilan Hard vs Normal ni tekshir (10 o'yinda kamida 8 g'alaba). "O'ylamoqda..." indikatori UI da (faqat CSS transform/opacity).
```

### 7. Hint, rang tanlash, Undo
```
B bo'limdagi 7-bosqichni bajar. Undo — 2 yarim yurish, AI o'ylayotganda bloklanadi. Hint — createSearch orqali eng yaxshi yurish, strelka bilan ko'rsatiladi.
```

### 8. Polish va saqlash holati
```
B bo'limdagi 8-bosqichni bajar: Web Audio tovushlari (user gesture dan keyin, o'chirib qo'yish mumkin), animatsiya, Game Over modali, saveState ko'rsatish (queued/saving/error, onRetrySave, eski tasdiqlanmagan natijalar ro'yxati), lang ga ergashish, instruksiya, hamma matn uz/ru/en. lang/saveState/progress o'zgarganda partiya qayta boshlanmasligini tekshir. Oxirida npm run build, npm run check, dist/chess.jsx hajmini chiqar.
```

### 9. Topshirish paketi
```
B bo'limdagi 9-bosqichni bajar: GameLab-AUTHOR-GUIDE.md 11-bo'lim chek-listini bandma-band tekshir (har band uchun dalil: fayl/qator yoki test), docs/HANDOFF.md ga qisqa pamyatka (boshqaruv, urinish chegarasi, ko'rsatkichlar, yosh, bog'liqliklar, ma'lum cheklovlar) va UZ/RU/EN tavsif yoz. Nima tekshirilmaganini (real qurilma, backend) ochiq yoz.
```

### Har bosqichdan keyin (tekshiruv uchun)
```
Hozirgi holatni tekshir: npm test, npm run build, npm run check, B bo'limdagi shu bosqichning checkbox larini birma-bir tekshirib chiq. Bajarilmaganlarini ayt, bajarilganlariga [x] qo'y.
```

---

## F. To'liq talablar (spec)

### 1. O'yin arxitekturasi va asosiy shaxmat mexanikasi

Shaxmat logikasi UI dan to'liq ajratilgan **Core Engine** shaklida yoziladi, shunda bir xil mantiq PvP va PvPC rejimlarida ishlaydi.

**Ma'lumotlar strukturasi.**
- Taxta: 8×8 2D massiv yoki 64 elementli 1D massiv (bitboard v1 da yo'q).
- O'yin holati FEN ga mos obyektda: navbatdagi o'yinchi, rokirovka huquqlari (`KQkq`), en passant nishon katagi, 50 yurish hisoblagichi (`halfmoveClock`), yurishlar soni (`fullmoveNumber`), yurishlar tarixi (Undo va 3 takror uchun).

**Yurishlarni generatsiya qilish.**
1. Psevdo-legal: dona geometriyasi bo'yicha barcha kataklar (o'z donasiga tushmaslik, yo'lni to'suvchi donalar hisobga olinadi).
2. Legal: har biri `makeMove` bilan sinaladi; o'z qirol shoh ostida qolsa, ro'yxatdan o'chiriladi, so'ng `unmakeMove`.

**Maxsus qoidalar va tugash shartlari.**
- **Rokirovka:** qirol va rux yurmagan, oradagi kataklar bo'sh, qirol shoh ostida emas, o'tadigan/tushadigan kataklar hujum ostida emas.
- **En passant:** faqat raqib piyodasi 2 katak yurganidan keyingi darhol yurishda.
- **Promotion:** piyoda 1- yoki 8-qatorga yetganda `PROMOTION_PENDING`; o'yinchi Farzin, Rux, Fil yoki Otni tanlaydi (AI odatda Farzin yoki Ot).
- **Mot:** legal yurish yo'q va qirol shoh ostida.
- **Pat:** legal yurish yo'q, qirol shoh ostida emas (durang).
- **Durang:** yetarsiz material, 50 yurish qoidasi, bir xil pozitsiya 3 marta takrorlanishi (Zobrist hash).
- **Timeout:** soat nolga tushsa, raqibda mot qilish materiali bo'lsa mag'lubiyat, aks holda durang. Vkladka yashirinsa soat to'xtaydi (LMS kontrakti, A.9).

### 2. AI algoritmi va 3 qiyinchilik rejimi (PvPC)

AI asosiy oqimda, UI qotmasligi uchun **bo'laklab** (`createSearch().step()`) hisoblanadi — LMS runtime'da Web Worker ruxsat etilmagan (A.3). Yadro: **Minimax + Alpha-Beta Pruning**.

**Baholash:** oqlar foydasiga musbat, qoralar foydasiga manfiy. `Score = Material + PST + Mobility + KingSafety`.
- Material: Piyoda 100, Ot 320, Fil 330, Rux 500, Farzin 900, Qirol 20000.
- PST: har dona uchun 8×8 bonus jadvali (ot markazda kuchli, piyoda oldinga siljigan sari qimmat, qirol debyutda burchakda, endshpilda markazda).

| Xususiyat | Easy | Normal | Hard |
|---|---|---|---|
| Qidiruv chuqurligi | 1–2 | 3 | 4–5+ (Iterative Deepening) |
| Algoritm | Oddiy Minimax | Minimax + Alpha-Beta | Alpha-Beta + Quiescence + Transposition Table |
| Baholash | Faqat material | Material + PST | Material + PST + piyoda strukturasi + endshpil |
| Yurish tartibi | Yo'q | Oddiy (avval urishlar) | MVV-LVA |
| Xato mexanizmi | Eng yaxshi 3–4 yurishdan tasodifiy (25% zaifroq) | Minimal tasodifiylik | Nol xato + Opening Book |
| Javob tezligi | Sun'iy 400–600 ms | 500–900 ms | 1–2.5 s (vaqt limiti) |

**Quiescence Search:** Normal/Hard da AI oxirgi chuqurlikda to'xtab qolmasligi (Horizon Effect) uchun barcha urish zanjirlari tugaguncha davom etadi.

### 3. Rejimlar

**PvP — Duel**
1. *Local Duel (bitta qurilmada):* navbat bilan yuriladi; **Auto-Flip Board** (har yurishdan keyin taxta 180° aylanadi, ixtiyoriy); mustaqil shaxmat soati (Bullet 1+0, Blitz 3+2 / 5+0, Rapid 10+0, Cheksiz).
2. *Online Duel (v2):* xona kodi/link, WebSocket orqali faqat yurish (`e2e4`), qonuniylik va vaqt serverda tasdiqlanadi.

**PvPC**
- Rang tanlash: Oq, Qora yoki Tasodifiy.
- **Undo** (oxirgi 2 yarim yurishni qaytaradi) va **Hint** (AI dan eng yaxshi yurish strelka bilan).

### 4. User stories

**Asosiy o'yin**
- *Yurish va ko'rsatmalar:* donani bosganimda u bora oladigan barcha legal kataklar ko'rinsin, chunki qoidalarni buzmasdan tez qaror qabul qilishim kerak.
- *Boshqaruv:* ham Drag & Drop, ham Click-to-Move bo'lsin (mobil va kompyuter odatlari turlicha).
- *Shoh haqida ogohlantirish:* qirol xavf ostida qolganda aniq vizual va ovozli signal bo'lsin.

**Rejimlar**
- *PvP Duel:* vaqt nazorati (masalan 5 daqiqa) va taxtani avtomatik aylantirishni sozlay olay.
- *PvPC qiyinchilik:* Easy da Undo va Hint ishlatib o'rganay.
- *Kuchli raqib:* Hard da AI taktik tuzoqlarga tushmasin va real debyutlar o'ynasin.

**Yakun va tahlil**
- *Natija:* o'yin tugagach aniq sabab ("Mot", "Vaqt tugadi", "Pat") ko'rinsin, bir tugma bilan "Qayta o'ynash" yoki taxtani ko'zdan kechirish mumkin bo'lsin.

### 5. UX/UI

Minimalizm va diqqatni chalg'itmaslik tamoyili.

**Ekranlar ketma-ketligi**
1. **Bosh ekran:** ikki yirik karta — PvP Duel va PvPC. Pastda tezkor sozlamalar (ovoz, taxta mavzusi).
2. **Sozlash modali:**
   - PvPC: qiyinchilik (Easy / Normal / Hard), rang (Oq / Tasodifiy / Qora), taymer.
   - PvP: o'yinchi ismlari, vaqt formati, Auto-Flip.
   - Bir bosishda "O'yinni boshlash".
3. **Asosiy o'yin ekrani:**
   - Markaz: 8×8 taxta, koordinatalar (`a-h`, `1-8`) chetki kataklarning burchagida.
   - Yuqori/pastki HUD: raqib va o'yinchi profili, faol taymer (navbatda ajralib yonadi), urilgan donalar va material ustunligi (`+3`).
   - Yon panel (desktop) / pastki bar (mobil): yurishlar tarixi (`1. e4 e5 2. Nf3`) va tugmalar (`Undo`, `Hint`, `Flip`, `Draw`, `Resign`).
4. **Promotion overlay:** butun ekranni to'smaydi, piyoda yetib borgan ustun ustida vertikal 4 dona tanlovi sifatida ochiladi.
5. **Game Over modali:** g'olib, sabab, qisqa statistika (yurishlar soni, sarflangan vaqt) va 3 harakat: Qayta o'ynash, Taxtani ko'rish, Bosh menyu.

**Mikro-interaksiyalar**
- Tanlangan dona: och sariq/yashil fon. Bo'sh legal katak: markazda yarim shaffof nuqta. Urish mumkin bo'lgan raqib donasi: halqa yoki burchak uchburchaklari. Oxirgi yurish: boshlang'ich va tugash kataklari yumshoq sariq. Shoh: qirol katagida qizil radial nur.
- Animatsiya 150–200 ms ease-out. Tovushlar: oddiy yurish (yog'och taqillashi), urish (keskinroq zarba), rokirovka (ikki ketma-ket tovush), shoh (ogohlantiruvchi signal), o'yin tugashi.
- AI o'ylash indikatori: Hard da 1–2 soniya o'ylaganda AI profilida nozik pulsatsiya yoki "O'ylamoqda..." holati.
