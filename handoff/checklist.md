# Muallif chek-listi (GameLab qo'llanmasi §11) — bandma-band

Belgilar: **[x]** — mahalliy tekshiruv bilan tasdiqlangan (dalil yonida); **[ ]** — hali tekshirilmagan / sizning tomoningizdan tekshirish kerak; **[~]** — qisman.

- [x] **Bitta JSX, marker / default export / `gameCenterManifest`; React 18.3.1, faqat `react` import.** `npm run check` (marker birinchi qator, literal manifest, faqat `react` import, dinamik import/Worker/fetch/localStorage/@font-face/react-dom yo'q) + `npm run test:dist` (fayl classic va automatic JSX runtime bilan ishga tushadi). Fayl boshida `import React from 'react'` bor — LMS qaysi JSX runtimeni ishlatsa ham ishlashi uchun.
- [x] **JSON kerak emas** (yo'q): barcha resurslar ichiga joylangan; `content` prop ishlatilmaydi; `content={null}` bilan ishlashi `test:dist` da tekshiriladi.
- [x] **Uch til va qurilmalar; touch hover/o'ng tugmasiz.** `tests/i18n.test.js` (uz/ru/en kalit va o'rin belgilari bir xil), `test:ui` (touch emulyatsiyasida bosish va sudrash, 9 xil o'lcham 360×560…1920×1080). [~] Real telefonda **tekshirilmagan** (emulyatsiya jismoniy qurilma tekshiruvi emas).
- [x] **Instruksiya va chiqish; ildiz konteynerga sig'adi.** «Qanday o'ynash» dialogi (3 til, kichik ekranda ichki skroll), o'yin ichida Menyu → Chiqish va sozlashda «Chiqish»; asosiy sahna skrollsiz (`test:ui` maket testlari).
- [x] **Har urinishda yangi UUID; start/end mos; g'alaba, mag'lubiyat, uzilish va qayta o'ynash.** `tests/attempt.test.js` + `test:ui` (start yuki aniq maydonlar, `levelId: null`, outcome xaritasi, aborted + player_exit tartibi `start → end → exit`, «Qayta o'ynash» yangi UUID).
- [x] **Ikki marta bosish natijani takrorlamaydi; cleanup soxta natija yubormaydi.** `Attempt.end()` bir marta; `test:ui`: natija oynasini qayta ochish, taxtani aylantirish, til almashishi, ko'rib chiqish — `end` soni 1; unmount testi — cleanup da `onAttemptEnd` yo'q.
- [x] **`queued` «saqlandi» deb yozilmaydi; boshlash/tugash xatolari ko'rinadi; qayta yuborish oldingi ID bilan.** `tests/attempt.test.js` (`describeSave`) + `test:ui` (error, queued; boshlash xatosi o'yin davomida; «Qayta yuborish» shu UUID).
- [x] **Eski tasdiqlanmagan urinish yangi o'yindan keyin yo'qolmaydi.** Sozlash ekranida va o'yin tugash oynasida alohida ro'yxat (status + qayta yuborish) — `test:ui`.
- [x] **`progress` / props yangilanishi o'yinni tiklamaydi.** `lang` va `saveState` o'zgarishi partiyani va urinishni saqlaydi (`test:ui`; mock host saveState ni doim yangilaydi). `progress` ko'rsatilmaydi, chunki o'yinda darajalar yo'q va rekord yo'q (`bestResult: null`) — ko'rsatiladigan narsa yo'q.
- [x] **Ko'rsatkichlar sonli va manifestga mos; rekord qoidasi / `scoreVersion`.** `metrics: { moves }` butun ≥ 0, manifestda e'lon qilingan; `bestResult: null` (v1 da rekord yo'q); `scoreVersion: 1`.
- [x] **Pauza/fon faol vaqtdan chiqarilgan; resurslar bo'shatiladi.** `visibilitychange` → soat va faol vaqt to'xtaydi, «Davom etish»; 10 daqiqalik fon `durationSeconds` ga kirmaydi (`test:ui`). Unmount: AI qidiruvi, soat/taymerlar, audio kontekst tozalanadi (`test:ui`).
- [~] **Litsenziyalar va haqiqiy tekshiruv natijalari.** Uchinchi tomon kutubxonasi ichiga joylanmagan. Grafik materiallar (Chess Origins donalari, Junior mascot/logo/ikonlar) buyurtmachidan; **ularning ishlatish huquqini mulk egasi tasdiqlashi kerak**. Haqiqiy natijalar va cheklovlar — `memo.md`. Emulyatsiya telefon tekshiruvi deb atalmagan.

## Muharrir / muallif tomonidan qilinishi kerak (avtomatik tekshirib bo'lmaydigan)
- [ ] CRM preview da (https://qa-newcrm.junior-it.uz/gamelab) yuklash va `manual-test.md` bo'yicha tekshirish (boshqaruv, instruksiya, tugash/qayta o'ynash, xatolar).
- [ ] Real telefonda (kamida bitta Android va/yoki iOS) `manual-test.md` ning "Telefon" bo'limini o'tish; natijani `memo.md` ga yozish.
- [ ] `kind: 'mixed'` va `ageRange.min: 7` ni tasdiqlash.
- [ ] Muqovani (`cover.png`) CRM orqali yuklash; tavsif (`description.md`) va kategoriyalarni kiritish.
- [ ] Nashrdan keyin o'quvchi sifatida (https://qa-go.junior-it.uz/gamelab) o'ynab, natija saqlanishini o'qib ko'rish (backend tekshiruvi).
