# Shaxmat — Junior GameLab

PvP (bitta qurilmada ikki o'yinchi) va kompyuterga qarshi (Easy / Normal / Hard) shaxmat. LMS ga **bitta `.jsx` fayl** sifatida topshiriladi (GameLab kontrakti `contractVersion: 1`, React 18.3.1, faqat `react` import).

## Tezkor boshlash
```powershell
npm install
npm start           # o'yinni brauzerda ochish: http://localhost:5173/?lang=uz (kod o'zgarsa o'zi yangilanadi)
npm test            # engine (perft, qoidalar, SAN), AI, soat, urinish modeli, i18n, ovoz
npm run build       # dist/chess.jsx
npm run check       # kontrakt tekshiruvi
npm run test:ui     # haqiqiy Chrome da UI tekshiruvi (Chrome kerak)
npm run test:dist   # topshiriladigan fayl, classic va automatic JSX runtime bilan
npm run test:visual # 7 o'lcham, 2D/3D, beshta taxta mavzusi, skrinshot va visual-qa.json
npm run test:setup  # 8 o'lcham, navbar, ikonlar, PvP/PvC va sozlamalar ustma-ust tushmasligi
npm run handoff     # build + check + test:dist, so'ng handoff/Chess-GameLab.jsx ga nusxalaydi
```

## Tuzilma
- `src/engine/` — shaxmat yadrosi (0x88, Zobrist, perft bilan tekshirilgan). Sof JS.
- `src/ai/` — baholash, qidiruv (bo'lakli `createSearch().step()`), transposition table, debyut kitobi. Sof JS.
- `src/ui/` — React komponentlari, i18n (uz/ru/en), soat, urinish modeli, tovush, tokenlar (`theme.js`), assetlar (`assets/`).
- `scripts/` — build yordamchilari, selfplay (AI vs AI), brauzer testlari, asset va muqova generatorlari.
- `handoff/` — muharrirga topshiriladigan paket: JSX, muqova, tavsif, pamyatka, chek-list, qo'lda sinov ro'yxati.
- `docs/` — dizayn konsepsiyasi (`DESIGN.md`) va GameLab qo'llanmasi. `CHESS_PLAN.md` — reja va bosqichlar, `CLAUDE.md` — loyiha qoidalari.

`chess_game_assets_pack/` (manba grafika, ~13 MB) repoga kirmaydi; faqat `npm run assets` va `npm run cover` uchun lokal kerak. Natija (`src/ui/assets/`) repoda turadi.

## Joriy dizayn (2026-12-03)

Standart: Chess Origins uslubidagi grafit / oltin interfeys va yog'och taxta, Junior logo va mascoti. Sozlamalarda och Junior mavzusi ham bor. 2D tekis taxta; 3D — tayyor dona renderlari bilan CSS perspektiva (WebGL yoki erkin aylanadigan 3D modellar emas). Tor ekranlarda o'qish va bosish qulayligi uchun burchak kamaytiriladi. Promotion tanlashda taxta tekislanadi.

Brauzer nomi, SVG favicon va cover barcha preview yig'malarida bir xil. Localhost avtomatik yangilanadi. `preview/index.html` offline ham ochiladi. Preview natija saqlashni simulyatsiya qiladi; haqiqiy LMS backend saqlashi alohida integratsiya tekshiruvini talab qiladi.
