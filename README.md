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
npm run test:profile # 6 o'lcham, kolleksiyalar, taxtalar, Profile va partiya holati
npm run test:personalization # yangi 25 asset, avatar/ramka/banner/bezak, ikkala UI mavzusi va dona kattaligi
npm run test:checkmate # mot animatsiyasi, kechiktirilgan modal, vkladka/taymer va accessibility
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

Motda avval oxirgi yurish, mot bo'lgan shohning og'ishi va ajratilgan katagi, g'olib hamda tushuntirish ko'rsatiladi. Natija modali 3 soniyadan keyin ochiladi; «Natija» tugmasi uni oldinroq ochadi. Soat va natija qaydi mot paytidayoq yakunlanadi. Boshqa vkladkada ko'rsatish vaqti pauzalanadi; animatsiya o'chirilsa statik ajratish va tushuntirish qoladi.

## Profile va kolleksiyalar (v1.2.0)

Navbar: oq fon shaffof qilingan, Junior logosining asl to'q sariq va to'q ko'k ranglari saqlangan; Junior Chess nomi ajralib turadi, navbar mascotsiz. Profile navbar yoki o'yin menyusidagi Profil tugmasidan ochiladi. Unda ism, avatar, ramka, profil banneri, bezak, dona kolleksiyasi, taxta, 2D/3D, och/qorong'i interfeys, ovoz, yurish animatsiyalari, koordinatalar va yurish belgilari tanlanadi. Jonli profil/taxta namunasi tanlovni ko'rsatadi. Profile ochilganda faol partiyaning soati va AI pauzalanadi; qaytishda davom etadi, urinish ID va yurishlar saqlanadi.

Asl kolleksiya va 5 ta eski taxtaga qo'shimcha: Classic, Cyborg, Knights, Robotchalar, Chelovechki — 60 dona, 5 bezakli va 5 tekis taxta. Sozlamalar sessiyaga tegishli; qayta yuklashda standartga qaytadi. ZIP manbalari o'zgartirilmaydi. O'yinda asl rasmlarning o'lchami/formatigina optimallashtirilgan nusxalari ishlatiladi; bezakli ramkalar ekran o'lchamiga moslashadi.

`profile-personalization.zip` dan 10 avatar, 5 ramka, 5 banner va 5 medal-bezak qo'shilgan. Medallar erishilgan natija emas, profil bezaklaridir. Dona nusxalaridagi ortiqcha shaffof chetlar kesilib, taxtadagi ko'rinadigan o'lchami kattalashtirilgan. Rejim kartalari bir xil banner/matn tuzilishida: och mavzu — oq kartalar, och kulrang fon, to'q sariq aksent; to'q mavzu — grafit va oltin.

Rejim kartalari uchun alohida 4 ta original banner chizilgan: Duel — ikki raqib dona to'plami va shaxmat soati; AI — dona va fikrlayotgan robot. Har birining och va to'q varianti bor. Fayllar: `src/ui/assets/mode-banners/`; generatsiya promptlari: `docs/mode-banners-2026-12-03.md`. Profil bannerlari alohida saqlanadi.

Assetlarni qayta yig'ish (manba `themes/*.zip` kerak; oddiy build uchun kerak emas):

```powershell
powershell -NoProfile -File scripts/extract-theme-assets.ps1
node scripts/import-theme-assets.mjs
node scripts/import-personalization.mjs
node scripts/build-brand-mask.mjs
```

Manba SHA-256 va chiqish fayllari: `src/ui/assets/collections-manifest.json` va `personalization-manifest.json`. Brauzer dalillari: `output/playwright/profile-*.png`, `personalization-*.png` va tegishli QA JSON fayllari.
