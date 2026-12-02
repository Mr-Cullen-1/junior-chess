# Qo'lda sinov ro'yxati (CRM preview va real telefon)

Bu bandlar avtomatik testlarda **tekshirib bo'lmaydi** (real brauzer sandbox, real qurilma, backend). Har bandni belgilab, topilgan muammoni yozib qo'ying.

## A. CRM preview (https://qa-newcrm.junior-it.uz/gamelab)
1. `Chess-GameLab.jsx` ni yuklang (JSON yo'q), muqova va tavsifni kiriting, qoralamani saqlab, preview oching. **Yuklash rad etilmasligi kerak** (xato kodlari: `component_and_manifest_required`, `manifest_literal_required`, `only_react_import_allowed`, `invalid_game_levels`). `invalid_game_levels` chiqsa — `kind: 'mixed'` va bo'sh `levelIds` mos kelmayapti; manifestda `kind` ni `free` (yoki `endless`) ga o'zgartirish yetarli.
2. Sozlash ekrani ko'rinadi, o'yin konteynerga sig'adi, sahifa skrollsiz. «Qanday o'ynash» va Sozlamalar ochiladi.
3. **PvP**: «O'yinni boshlash», bir nechta yurish, soat yuradi. Ahmoq moti: `f3 e5 g4 Qh4#` → natija oynasi, «Saqlandi» (preview tasdiqni taqlid qiladi). «Qayta o'ynash» → yangi partiya.
4. **Kompyuterga qarshi**: Oson/O'rtacha/Qiyin — kompyuter javob beradi, «O'ylamoqda…» ko'rinadi, sahifa qotmaydi. Maslahat strelkasi chiqadi, Orqaga 2 yarim yurishni qaytaradi.
5. O'yin o'rtasida Menyu → Chiqish: tasdiq so'raydi, so'ng chiqadi (urinish `aborted` bo'lib qayd etilishi kerak).
6. Vkladkani almashtirib 10–15 soniya kutib qayting: «Pauza» qoplamasi, soat to'xtagan, «Davom etish» bosilgach davom etadi.
7. **Ovoz**: yurishda tovush chiqadimi; Sozlamalardan o'chirilsa jim bo'ladimi. (Sandbox ovozni bloklasa — o'yin baribir ishlashi kerak.)
8. Til almashtirish (UZ/RU/EN, platforma orqali): o'yin boshidan boshlanmaydi, matnlar almashadi.

## B. Real telefon (Android Chrome yoki iOS Safari, kamida bittasi; vertikal va gorizontal)
9. Dona bosib yuriladi va **barmoq bilan sudrab** yuriladi; sudrash paytida sahifa skroll qilmaydi/yaqinlashmaydi.
10. Kataklar va tugmalar barmoq bilan aniq bosiladi (o'lchamlari kichik emasmi); yozuvlar kesilmaydi (ayniqsa RU).
11. Piyoda oxirgi qatorga yetganda tanlash ustuni to'g'ri chiqadi.
12. Ekran qulfi/ilovalar almashganda soat to'xtaydi, qaytganda yutqazilmaydi.
13. **Qiyin** daraja: javob vaqti ≈ 3 soniyadan oshmaydimi (eng sekin qurilmada ham); isitilganda ham qotmaydimi.
14. Ovoz: birinchi bosishdan keyin eshitiladimi; ovoz o'chirilsa jim.
15. Klaviatura ochilganda (PvP ism kiritish) maket buzilmaydi.

## C. Nashrdan keyin (https://qa-go.junior-it.uz/gamelab, o'quvchi sifatida)
16. Bir partiya o'ynab tugating; natija saqlanganini qayta ochib o'qing (backend). Tarmoq uzilsa «Navbatda»/«Saqlanmadi» + «Qayta yuborish» to'g'ri ko'rinishini tekshiring.

Topilgan muammolar: ______________________________________________
