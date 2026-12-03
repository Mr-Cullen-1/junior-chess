## A. Loyiha qoidalari (sessiya buni `CLAUDE.md` ga ko'chiradi)

**Maqsad:** Junior Game Lab uchun shaxmat: **PvP (local duel)** va **PvPC (Easy/Normal/Hard)**. To'liq talablar F bo'limda.

### LMS kontrakti
- `GameLab-AUTHOR-GUIDE.md` — LMS qabul qilish kontrakti (`contractVersion: 1`, React 18.3.1). Loyihada `docs/GameLab-AUTHOR-GUIDE.md` sifatida turadi. Shubha bo'lsa — shu fayl hal qiladi.
- Har bosqich oxirida `npm run check` (dist/chess.jsx ni kontrakt bo'yicha tekshiradi) yashil bo'lishi shart.

### Dizayn
- Dizayn konsepsiyasi: `docs/DESIGN.md` (token tizimi, maket, ekranlar, asset qarorlari). UI (3-bosqich va keyin) shunga mos yoziladi.
- Rang/shrift/burchak qiymatlari kodga qattiq yozilmaydi — `src/ui/theme.js` tokenlaridan olinadi (`themeVars()` → `.chess-app` ildiziga CSS o'zgaruvchilar). Junior brend ranglari shu yerda.
- Asset manbasi: `chess_game_assets_pack/`. Rasmga "pishirilgan" matn/koordinata ishlatilmaydi (i18n va flip uchun CSS/SVG da quriladi). Faqat 2D donalar 1:1 ishlatiladi.
- Mascot (7 poza, ~0.9 MB/dona) build da ~256 px WebP ga kichraytiriladi. 2026-12-03 foydalanuvchi tuzatishi: navbar mascotsiz; Junior logosi Brand.jsx orqali oq fonsiz, ASL to'q sariq va to'q ko'k ranglarda ko'rsatiladi. Logoni qayta bo'yash va eski oq badge talabi bekor qilingan. Och UI Junior platformasi, to'q UI Chess Origins uslubida; rejim kartalari bir xil shakldagi bannerlardan foydalanadi.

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
pos.hasMatingMaterial(color)  // 'w'|'b'; timeout qoidasi uchun (4-bosqich). Yetarsiz material = ikkala tomonda yo'q
pos.perft(depth)          // faqat test uchun, tez bo'lishi kerak

// 2-bosqichdan: har bir yurish obyektida `san`, `piece`, `color`, `captured?`; flags — 'n' oddiy · 'b' 2 katak · 'c' urish ·
// 'e' en passant · 'p' promotion · 'k'/'q' rokirovka (kombinatsiya: 'cp').
pos.makeMove(m)           // m: { from, to, promotion? } | 'e2e4' | SAN ('Nf3', 'O-O', 'e8=Q'); yurishni (san bilan) qaytaradi
pos.legalMovesFrom('e2')  // UI nuqtalari uchun
pos.pieceAt('e4')         // { color, type } | null
pos.hash / pos.repetitionCount()   // Zobrist (64 bit, incremental); takrorlanish hisobi
```

### Buyruqlar
```powershell
npm install
npm test          # node --test (perft va qoida testlari)
npm run build     # dist/chess.jsx (+ post-process)
npm run check     # dist/chess.jsx ni LMS kontrakti bo'yicha tekshirish
npm run dev       # build --watch (faqat dist/chess.jsx; brauzerda ochilmaydi)
npm start         # lokal dev-server: http://localhost:5173/?lang=uz (mock host, avtomatik qayta yig'iladi va yangilanadi)
npm run assets    # chess_game_assets_pack/ -> src/ui/assets/ (kichraytirilgan dona/tekstura/ikon; faqat asset o'zgarganda)
npm run preview   # preview/index.html — o'yinni LMS siz brauzerda ochish (mock host, ?w=360&h=640&lang=uz)
node scripts/selfplay.mjs normal easy 10 [--seed N]   # AI vs AI (ranglar navbatma-navbat), natija + step() uzunliklari
npm run test:ui   # haqiqiy Chrome da UI tekshiruvi (maket 9 o'lchamda, click/drag/touch/klaviatura, promotion, mot) — Chrome kerak
node scripts/shot.mjs out.png 360 640 uz e2e4,e7e5 [wood|marble|cyber]   # skrinshot (yurishlar bosish bilan)
```

### AI (src/ai/)
- `eval.js` (material / pst / full), `levels.js` (daraja sozlamalari, `thinkDelay`), `search.js` (`bestMove` sinxron, `createSearch().step()` bo'lakli; bir kod yo'li), `tt.js` (transposition table), `book.js` (debyut kitobi, xesh bo'yicha). Tasodif faqat yakuniy tanlovda va kitobda (`opts.rng`) — testlar deterministik; Hard da vaqt limiti (`timeMs`) natijani mashinaga bog'laydi, shuning uchun deterministik testlarda `timeMs: Infinity, maxDepth: N` beriladi.
- Qidiruv tugunlari `begin/next/apply/end` primitivlari orqali yuradi: rekursiv `negamax` va bo'lakli aniq stek sikli bir xil mantiqdan foydalanadi (Easy/Normal/Hard bitta kod yo'li).
- AI tezlik uchun engine ning ichki API sidan foydalanadi (`pos._legal/_make/_unmake/_toPublic`, `generatePseudo`) — bu AI va engine bir qatlam bo'lgani uchun ruxsat; UI esa faqat ochiq API va `createSearch`/`runSearch` (`src/ui/aiRunner.js`) dan foydalanadi.
- `createSearch` har step() oxirida `pos` ni asl holatida qoldiradi (UI o'qishi xavfsiz). UI qidiruvni pauza/yangi o'yin/unmount da `job.cancel()` bilan to'xtatadi.

### Ish tartibi
- Bosqichlarni B bo'limdagi tartibda bajar. Har bosqich oxirida `npm test`, `npm run build` va `npm run check` yashil.
- **1-bosqichda perft o'tmaguncha UI yozilmaydi.** Engine xatosini keyin topish eng qimmat.
- Yangi qoida yoki xato topilsa — avval test, keyin tuzatish.
- `npm run build` oxirida `dist/chess.jsx` hajmi chiqadi (chegara 10 MiB).
- `npm run check` yiqilsa — kontrakt buzilgan: birinchi shuni tuzat, funksiya qo'shma.
- v1 ga kirmaydi: Online duel, katta debyut bazasi, puzzle rejimi, `bestResult` (rekord).
