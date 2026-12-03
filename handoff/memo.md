# Shaxmat (Chess) — qisqa pamyatka

Muharrir (editor) uchun. Fayl: `Chess-GameLab.jsx` (UTF-8, taxminan 548 KB, bitta fayl, JSON yo'q). Cover — `cover.png`. Tavsif — `description.md`.

2026-12-03 yangilanishi: Chess Origins asosidagi grafit/oltin UI, yog'och taxta, Junior identiteti. 3D ko'rinish CSS perspektiva va tayyor 3D renderlardan iborat; WebGL modeli emas. 2D ko'rinish tekis. Taxta mavzusi va ko'rinish o'zgarsa joriy partiya saqlanadi. Lokal brauzer tekshiruvlari haqiqiy LMS backend saqlashini isbotlamaydi.

## O'yin haqida
| | |
|---|---|
| `gameId` / `version` | `chess` / `1.1.0` |
| `kind` | `mixed` (rejimlar: PvP va kompyuterga qarshi; darajalar yo'q — `levelIds: []`, `levelId` doim `null`). **Tasdiqlash kerak:** agar platforma `mixed` + bo'sh `levelIds` ni qabul qilmasa yoki `free`/`endless` afzal bo'lsa — manifestdagi bitta qator o'zgaradi |
| `modeIds` | `pvp`, `easy`, `normal`, `hard` |
| Yosh | `ageRange.min = 7` (**tasdiqlash kerak**); sinf ko'rsatilmaydi |
| Qurilmalar | mobil va PC; `orientation: any`; 360 px kenglikdan |
| Tillar | UZ / RU / EN (platformaning `lang` propi; o'yin ichida alohida til tanlagich yo'q) |
| Rekord | yo'q: `bestResult: null`, `scoreVersion: 1` |

## Boshqaruv
- **Donani yurish:** donani bosing, so'ng yashil nuqtali katakni bosing — yoki donani sudrab olib boring (touch va sichqoncha). Hover va o'ng tugma kerak emas.
- **Klaviatura (PC):** strelkalar — katak tanlash, Enter/Space — tanlash/yurish, Esc — bekor qilish; ko'rinadigan fokus.
- **Pastki panel:** Orqaga (kompyuterga qarshi — 2 yarim yurish), Maslahat (strelka; faqat kompyuterga qarshi), Burish, Durang (faqat PvP, ikkala o'yinchi roziligi), Taslim, Menyu (mavzu, ovoz, yangi o'yin, chiqish).
- **Sozlash ekrani:** rejim, daraja (Oson / O'rtacha / Qiyin), rang (Oq / Tasodifiy / Qora), vaqt (1+0, 3+2, 5+0, 10+0, cheksiz), PvP da ismlar va avtomatik burish. Yuqorida — «Qanday o'ynash» (yo'riqnoma) va Sozlamalar (ovoz, taxta mavzusi).
- **Chiqish:** o'yin ichida Menyu → Chiqish (`onExit`); sozlash ekranida «Chiqish».

## Urinish (attempt) chegarasi
**Bir partiya = bir urinish.** Sozlash ekranida «O'yinni boshlash» → `onAttemptStart` (yangi UUID, `levelId: null`). Partiya tugashi (mot, pat, durang qoidalari, vaqt tugashi, taslim, kelishilgan durang) → `onAttemptEnd` roppa-rosa bir marta. Chiqish yoki bosh menyuga qaytish (partiya tugamagan bo'lsa) → avval `aborted` (`reason: 'player_exit'`), keyin `onExit`. «Qayta o'ynash» — yangi UUID; «Taxtani ko'rish» — yangi urinish emas.

| Holat | `outcome` | `reason` |
|---|---|---|
| PvP, partiya tugadi | `finished` | `checkmate` / `stalemate` / `insufficient` / `fifty` / `repetition` / `timeout` / `resign` / `agreed_draw`; g'olib `data.winner` da |
| Kompyuterga qarshi: o'yinchi yutdi | `success` | shu sabablar |
| Kompyuterga qarshi: o'yinchi yutqazdi (mot, vaqt, taslim) | `failure` | shu sabablar |
| Kompyuterga qarshi: durang | `finished` | shu sabablar |
| Chiqish | `aborted` | `player_exit` |

## Ko'rsatkichlar
- `metrics: { moves }` — qilingan yarim yurishlar soni (butun, ≥ 0); manifestda e'lon qilingan (`min: 0, integer: true`).
- `durationSeconds` — faol soniyalar. Oyna/vkladka yashirilgan vaqt kirmaydi: soat to'xtaydi, «Davom etish» qoplamasi chiqadi, qaytganda mag'lubiyat bo'lmaydi.
- `data`: `{ result, reason, winner, playerColor, timeControl, san }` (JSON, ≪ 1 MiB). `playerColor` PvP da `null`.

## Bog'liqliklar va cheklovlar (platforma talablari)
- Faqat `react` import (React 18.3.1). Boshqa kutubxona **yo'q** (`dependencies: []`), JSON **yo'q**, tashqi tarmoq/CDN/`fetch`/`localStorage`/Web Worker/`@font-face` **yo'q**.
- Rasmlar (donalar, mascot, logo) `data:` URI sifatida ichiga joylangan; ovozlar Web Audio bilan sintez qilinadi (fayl yo'q).
- Kompyuter (AI) asosiy oqimda bo'laklab hisoblanadi (Worker ishlatilmaydi).

## Bilinadigan cheklovlar (halol ro'yxat)
1. **Real telefonda / planshetda sinalmagan.** Tekshiruvlar Chrome (headless) va uning mobil emulyatsiyasida o'tkazilgan; bu jismoniy qurilma tekshiruvi emas.
2. **CRM preview va ustoz/o'quvchi sinovi (qa-newcrm / qa-go) o'tkazilmagan.** Mahalliy mock-host autentifikatsiya, navbat va backend ishini isbotlamaydi.
3. **Ovoz** foydalanuvchi harakatidan keyin yoqiladi; CRM sandbox ida ovoz ishlashi tekshirilmagan (ishlamasa o'yin to'xtamaydi, sozlamalardan o'chirish mumkin).
4. **Kompyuter tezligi** mobilda o'lchanmagan. «Qiyin» darajada qidiruv vaqt bilan cheklangan (≈2 s): sekin qurilmada ham javob vaqti oshmaydi, lekin qidiruv chuqurligi kamayadi (o'yin kuchi pasayadi).
5. Taxta mavzusi va ovoz sozlamalari faqat sessiya ichida (saqlanmaydi).
6. 50 yurish / uch marta takrorlanish / yetarsiz material avtomatik durang deb qayd etiladi (da'vo qilish talab qilinmaydi).
7. Kompyuter durang taklifini qabul qilmaydi (tugma kompyuterga qarshi rejimda yo'q).

## Tekshiruvlar natijasi (2026-12-02, mahalliy)
| Tekshiruv | Natija |
|---|---|
| `npm test` (engine perft, qoidalar, SAN, AI, soat, urinish modeli, i18n, ovoz) | 182/182 |
| `npm run test:ui` (haqiqiy Chrome: 9 xil o'lchamda maket, click/drag/touch/klaviatura, soat, vkladka yashirinishi, urinish callbacklari, saqlash holati, AI, Undo/Hint, ovoz, mascot, ko'rib chiqish) | 69/69 |
| `npm run test:dist` (topshiriladigan fayl, classic va automatic JSX runtime bilan) | 2/2 |
| `npm run check` (marker, faqat `react` import, literal manifest, tashqi URL yo'q, hajm) | OK, taxminan 548 KB |
| AI: Normal vs Easy (4 seed × 10 o'yin + 1 × 10) | 50/50 g'alaba |
| AI: Hard vs Normal (2 s limit, 10 o'yin) | 10/10 g'alaba |
| Hard: mot-in-2 (to'liq qidiruv bilan tekshirilgan tasodifiy pozitsiyalar) | 12/12 |
| Engine perft (boshlang'ich, Kiwipete, 3–6-pozitsiyalar; chuqur rejim) | o'tadi |

## Litsenziyalar
Ichiga joylangan uchinchi tomon kutubxonasi **yo'q**. Grafik materiallar (shaxmat donalari — «Chess Origins» paketi; Junior roboti, logo, ikonlar) buyurtmachi tomonidan taqdim etilgan; ularni ishlatish huquqi mulk egasi tomonidan tasdiqlanadi. Oltita ikon (burish, durang, taslim, sozlama, menyu, soat) shu loyiha uchun qayta chizilgan.
