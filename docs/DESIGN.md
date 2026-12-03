# Chess for Game Lab — dizayn konsepsiyasi

> **Amaldagi yo'nalish — 2026-12-03:** foydalanuvchi ikkala dizaynni birlashtirishni, lekin stil bo'yicha **Chess Origins'ga ko'proq urg'u** berishni tanladi. Shu qaror pastdagi tarixiy och/pastel standartni almashtiradi. Standart `dark` + `wood`: grafit #16191D, oltin #D8BC83, ingichka chegarali shaffof panellar, me'yorlangan rejim rasmlari. Junior logo va mascot o'z assetlari bilan saqlanadi; `light` qo'shimcha tanlov. `origins.css.js` mavjud komponentlar uchun umumiy vizual qatlam, ranglar `theme.js` tokenlarida. 3D — CSS perspektiv taxta + tayyor 3D renderlar; 2D — tekis taxta + 2D donalar. Mobil burchak kichikroq; promotion paytida taxta tekislanadi. Harakat koordinatalari ekrandagi haqiqiy katak orqali aniqlanadi. Barcha effektlar reduced-motion sozlamasiga bo'ysunadi.

Manba: `chess_game_assets_pack/` (referenslar, palitralar, 2D/3D assetlar, HUD/VFX). Bu hujjat o'sha paketni ko'rib chiqish natijasi va v1 uchun dizayn qarorlari. Texnik qoidalar (LMS kontrakti, Worker yo'qligi, CSS ildizi) — `CLAUDE.md` va `docs/GameLab-AUTHOR-GUIDE.md` da; ziddiyat bo'lsa ular ustun.

> **Qaror o'zgardi (foydalanuvchi talabi):** standart ko'rinish endi **och pastel** (Junior kabi issiq krem + och havorang, oq kartalar), lekin "o'yin atmosferasi" saqlanadi: fonda katta shaxmat donalari siluetlari, xira shaxmat naqshi va rangli nur dog'lari. Qorong'i mavzu (avvalgi §1 yo'nalishi) Sozlamalarda tanlov sifatida qoldi. Kirish ekrani ref_02 ga mos qayta qurildi: ikkita katta rejim kartasi (Ikki o'yinchi / Kompyuterga qarshi) + "o'yin sozlamalari" paneli + "O'yinni boshlash"; desktopda skrollsiz va butun ekranni egallaydi. Tokenlar: `UI_THEMES` (theme.js), kontrast `tests/theme.test.js` da tekshiriladi.

> **Rasmiy Junior palitrasi (foydalanuvchi taqdim etgan, ustun):** `#FA4F28` to'q sariq (brend/asosiy tugma), `#6C47FF` binafsha, `#2FA84F` yashil, `#FF8B71` marjon, `#1E1B39` to'q indigo; shrift — Aeonik (Bold/Regular). Pastdagi 3-bo'limdagi eski qiymatlar (`#FF512B`, ko'kimtir grafit) logodan olingan taxminiy qiymatlar edi va almashtirildi. Joriy qiymatlar `src/ui/theme.js` da (`JUNIOR`, `UI_THEMES`): matn — indigo; fon — marjon/binafshadan pastel (och) yoki indigo (qorong'i); Easy — yashil, Normal — binafsha, Hard — indigo (qorong'i mavzuda marjon). Matn sifatidagi ranglarning kontrasti `tests/theme.test.js` da (AA) tekshiriladi, shuning uchun yashil matn `#2FA84F` ning to'qroq varianti (`#1B7F3B`) bilan beriladi, `#2FA84F` o'zi chegara/fon uchun. **Aeonik** tijoriy shrift, kontrakt bo'yicha `@font-face` va tashqi fayl mumkin emas: shrift ro'yxatining boshida turadi (qurilmada o'rnatilgan bo'lsa ishlatiladi), aks holda tizim shrifti. Shriftni aniq ko'rsatish kerak bo'lsa, uni JSX ichiga `data:` sifatida joylash uchun litsenziya va hajm (~100 KB+) masalasi alohida hal qilinadi.

**Holat:** Junior identiteti (logo, mascot, ikonlar) qabul qilindi; brend ranglari ulardan olinib `src/ui/theme.js` ga yozildi (3-bo'lim). "Chess Origins" paketining oltin aksenti Junior to'q sarig'iga almashtirilgan. Ochiq qarorlar — 12-bo'lim.

---

## 1. Vizual yo'nalish

**"Modern Tactile Chess"** — qorong'i ko'kimtir grafit sahna, issiq yog'och taxta, shishasimon (glassmorphism) HUD, Junior to'q sariq aksenti.

- **Sahna:** chuqur ko'kimtir grafit fon (`#12141C`), taxta asosiy fokus. Hech qanday ortiqcha bezak.
- **HUD:** yarim shaffof "shisha" kartalar, yumshoq burchak (16–20 px), ingichka rangli kontur. Rang = ma'no (daraja, navbat, shoh xavfi).
- **Taxta:** taktil, tabiiy material (yog'och/marmar) yoki minimal neon (cyber).
- **Tamoyil:** rang va shakl bilan ma'no beriladi, matn bilan emas (bolalar uchun, 3 til uchun).
- **Kayfiyat:** jiddiy, lekin do'stona. Junior roboti (mascot) shu jiddiy fonda "jonli" nuqta bo'ladi (9-bo'lim).

## 2. Asset paketi: nima ishlatiladi, nima faqat namuna

Hamma yakka PNG lar shaffof fonli. Chess paketi ~6.7 MB (referenslar 2.9 MB — build ga kirmaydi); Junior paketi ~6 MB (5.9 MB — mascot, kichraytiriladi).

| Papka | Tarkibi | Qaror | Sabab |
|---|---|---|---|
| `01_references` | 5 ta maket | **Faqat namuna** | Dizayn manbai. `ref_05` (arxitektura) kontraktga zid joylari bor — 10-bo'lim |
| `02_color_palette` | master + 4 palitra | **Qisman token manbai** | Taxta mavzulari va semantik ranglar olingan; brend ranglari Junior dan (3-bo'lim) |
| `brand/`, `icons/`, `mascot/`, `docs/` | logo, 24 ikon, 7 mascot poza, handoff | **Junior identiteti** | Bridge Master paketidan qisman ko'chirma; 9-bo'limga qarang |
| `03_2d_boards` | 3 taxta (1024²) + tile swatch | **Taxtani CSS/SVG da qayta chizamiz**, teksturani swatch dan olamiz | Taxta rasmiga koordinatalar (a–h, 1–8) va ramka "pishirilgan" → **Auto-Flip da koordinatalar teskari bo'lib qoladi**, burchak raqamlari ham. Tile swatch (yog'och/marmar teksturasi) kerak bo'ladi |
| `04_2d_pieces` | 12 dona (512², shaffof) | **To'g'ridan-to'g'ri ishlatamiz** | Staunton uslubi, qora donalarda och kontur (qorong'i katakda ham ko'rinadi). Tayyor |
| `05_3d_elements` | 12 dona + 3 izometrik taxta | **Ixtiyoriy (v1.1)** | 11-bo'limga qarang |
| `06_ui_hud_and_vfx` | kartalar, tugmalar, modal, VFX | **Qayta quramiz (CSS/SVG)**, rasm = namuna | Matn rasmga "pishirilgan" ("AI · HARD", "THINKING…", "HINT", "CHECKMATE", "REMATCH") — i18n (uz/ru/en) imkonsiz. `hud_move_history_panel` va `hud_gameover_modal` da render nuqsonlari bor (oq qatorda matn ko'rinmaydi, ustida yarim shaffof qatlam). VFX larda kulrang soya "pishgan" — qorong'i katakda iflos ko'rinadi |

**Qayta ishlatiladigan (1:1):** 12 ta 2D dona. **Qolgan hamma narsa** — palitra va shakl bo'yicha qayta quriladi.

## 3. Token tizimi (`src/ui/theme.js` + CSS o'zgaruvchilari)

CSS o'zgaruvchilar faqat `.chess-app` da e'lon qilinadi (A.7). Uch qatlam:

### 3.1 Brend qatlami — Junior
Palitra alohida fayl sifatida berilmagan (handoff da tilga olingan `design-tokens.json/.css` paketda yo'q), shuning uchun u **logo, mascot va ikonlardan** olindi. Kod qiymatlari — [src/ui/theme.js](../src/ui/theme.js) (`BRAND`).

| Token | Qiymat | Manba / vazifasi |
|---|---|---|
| `--brand` | `#FF512B` | Junior logo belgisi (`junior-symbol-redrawn.svg`). Asosiy tugma, faol aksent |
| `--brand-hover` / `--brand-pressed` | `#FF6A47` / `#E5431F` | holatlar |
| `--brand-ink` | `#13141D` | brend fon ustidagi matn (logo yozuvining rangi) |
| `--bg` | `#12141C` | sahna foni: ko'kimtir grafit (mascot kozlogi + logo yozuviga yaqin) |
| `--surface` / `--surface-solid` | `rgba(30,34,52,.72)` / `#1E2234` | HUD "shisha" kartasi / `backdrop-filter` yo'q qurilmalar uchun zaxira |
| `--surface-2` | `#2A2F45` | ichki panel, ikkilamchi tugma (mascot kozlogi ko'ki) |
| `--stroke` | `rgba(255,255,255,.10)` | ingichka kontur |
| `--text` / `--text-dim` | `#F7EBDB` / `#A3A8BC` | mascot dubulg'asi kremi / ikkilamchi matn |
| `--focus` | `#64FAFC` | mascot ko'zlari (cyan); klaviatura fokus halqasi |
| `--gold` | `#FFCF27` | yulduz/kubok ikonlari (paketdagi sariq) |
| `--radius` / `--radius-sm` | `16px` / `10px` | burchaklar |
| `--font-ui` / `--font-mono` | tizim shriftlari | web-font yo'q (kontrakt). Soat va SAN — mono, `tabular-nums` |

**Chess Origins palitrasidan farq:** oltin (`#D4AF37`) brend rangi bo'lmaydi → Junior to'q sarig'i. Neytral grafit → ko'kimtir grafit. Oltin faqat *Marble & Gold* taxta mavzusida va yulduz/kubokda qoladi.

**Kontrast (WCAG):**
| Juftlik | Nisbat | Xulosa |
|---|---|---|
| `--text` / `--bg` | 15.6 | ✓ |
| `--text-dim` / `--surface` | 6.7 | ✓ |
| `--brand-ink` / `--brand` | 5.6 | ✓ brend tugmada **to'q matn** (kichik matn ham) |
| oq / `--brand` | 3.25 | ✗ kichik matn uchun yaramaydi; faqat yirik (≥ 24 px yoki ≥ 19 px qalin) |
| `--brand` / `--bg` | 5.7 | ✓ aksent chiziq/ikon |
| `--focus` / `--bg` | 14.6 | ✓ |

### 3.2 Semantik qatlam — ma'no rangi
| Token | Qiymat | Ma'no | Izoh |
|---|---|---|---|
| `--easy` | `#34D399` | Easy | o'zgarmagan |
| `--normal` | `#60A5FA` | Normal | o'zgarmagan |
| `--hard` | `#F59E0B` | Hard | o'zgarmagan (brend `#FF512B` dan ajraladi: sariqroq) |
| `--check` | `#F43F5E` | shoh xavfda | **o'zgargan** (paketda `#EF4444`): u brend to'q sarig'iga deyarli bir xil tusda edi. Rang yolg'iz signal emas: radial nur + pulsatsiya + ovoz |
| `--legal` | `#A3E635` | legal nuqta, hint, tanlangan | o'zgarmagan |
| `--capture` | `#F59E0B` | urish halqasi | shakl (halqa + burchaklar) rangni to'ldiradi |
| `--last-move` | `rgba(255,207,39,.35)` | oxirgi yurish | `--gold` asosida |
| `--turn` / `--ok` / `--warn` | `#34D399` / `#34D399` / `#F59E0B` | faol navbat / "Saqlandi" / "Navbatda" | |

Eslatma: `--check` matn sifatida (< 10 s soat) kontrasti 4.3 — shuning uchun faqat **yirik/qalin** raqamda ishlatiladi.

### 3.3 Taxta mavzulari (`BOARD_THEMES`)
| Mavzu | Och katak | To'q katak | Ramka | Aksent | Oq dona | Qora dona | Fon |
|---|---|---|---|---|---|---|---|
| **Classic Wood** (default) | `#EED9B7` | `#7B4B2A` | `#3D2516` | — | `#F3ECD8` | `#24211E` | `#121417` |
| **Marble & Gold** | `#EAECEF` | `#2E333B` | `#1A1D24` | `#D4AF37` | `#F7F8FA` | `#1A1D24` | `#111318` |
| **Cyber Minimal** | `#363E4F` | `#1E232E` | `#14171F` | `#00D4FF` | `#F0F6FC` | `#14171F` | `#0E1015` |

Mavzu faqat taxtani (va unga bog'liq sahna fonini) o'zgartiradi, brend qatlamiga tegmaydi. Mavzu tanlovi sessiya ichida saqlanadi (A.8). Donalar hamma mavzuda bitta to'plam (2D PNG).

## 4. Dona va taxta

- **Dona:** 12 PNG (512²) → build oldidan 192 px ga kichraytiriladi (katak 40–90 px, 2× zichlik uchun yetarli), WebP/PNG-8. Taxminiy hajm: 12 × ~10 KB.
- **Taxta:** `<div>` setka + CSS. Och/to'q katak — token rangi + (Wood/Marble da) tekstura. Tekstura `board_2d_tile_swatches_all.png` dan kesib olinadi (≤ 128 px, takrorlanadigan). Ramka, koordinatalar, burchak raqamlari — CSS/matn: flip va tilga mos.
- **Koordinatalar:** `a–h`, `1–8` chetki kataklar burchagida (plan F.5), kichik, past kontrastli; flip da to'g'ri yo'nalishda.
- **Knight** (ot) rasmda doim chapga qaragan — flip da ham aylantirilmaydi (soya/yo'nalish buzilmasin).

## 5. Maket (layout) — konteynerga qarab, viewport ga emas

Ildiz o'lchami ref/`ResizeObserver` bilan o'lchanadi (A.7). Ikki rejim: **keng** (en/bo'yi ≥ ~1.25) va **tik**. Sahna hech qachon skroll qilmaydi.

```
KENG (desktop, 16:9)                          TIK (mobil, 9:16, 360×640 dan)
┌──┬───────────────────────────┬───────────┐  ┌───────────────────────────┐
│ E│                           │ Raqib     │  │ [avatar] Raqib · daraja   │
│ v│        TAXTA              │ kartasi   │  │          04:32  ▮ o'ylamoqda│
│ a│     (kvadrat, markazda)   ├───────────┤  ├───────────────────────────┤
│ l│                           │ Yurishlar │  │ ▬▬▬▬▬▬▬░░░░  material bar │
│  │                           │ (SAN)     │  ├───────────────────────────┤
│ b│                           ├───────────┤  │                           │
│ a│                           │ O'yinchi  │  │         TAXTA             │
│ r│                           │ kartasi   │  │       (kenglik−32)        │
│  │                           ├───────────┤  │                           │
│  │                           │ ⟲ 💡 ⇅ 🔊 │  ├───────────────────────────┤
└──┴───────────────────────────┴───────────┘  │ [avatar] Siz · 04:48  +3  │
 ~4%          ~65%                 ~25%       │ 1. e4 e5  2. Nf3 Nc6  ›   │
                                              │ [Undo][Hint][Flip][Draw][Resign]│
                                              └───────────────────────────┘
```
- **Tugmalar** ≥ 44×44 px; ikon + (3 tilli) qisqa yorliq. Ikonlar inline SVG (paketdagi tugma rasmlari matnli, ishlatilmaydi).
- **Taxta o'lchami:** `min(mavjud kenglik, mavjud balandlik − HUD)`, katak ≥ 40 px (A.6). Sig'masa HUD ixchamlashadi (karta → bir qator), taxta kichraymaydi.
- **Material bar:** keng rejimda vertikal (chapda), tik rejimda gorizontal (taxta tepasida). 12-bo'limga qarang (nima ko'rsatadi).

## 6. Ekranlar

1. **Bosh ekran** (`ref_02`): sarlavha + 2 yirik karta — **PvP Duel** va **PvPC**; tepa o'ngda sozlamalar (ovoz, taxta mavzusi). Profil tugmasi **yo'q** (foydalanuvchi LMS da).
2. **Sozlash** (`ref_02` pastki panel): PvPC — daraja (Easy/Normal/Hard, rangli qator + 1 qator tavsif), rang (Oq/Tasodifiy/Qora), vaqt; PvP — ismlar, vaqt, Auto-Flip. Bir bosishda "O'yinni boshlash" (brand tugma). Mobilda — pastdan chiqadigan varaq (bottom sheet), qadamsiz.
   - **Vaqt tanlash:** ref dagi aylana "dial" o'rniga **chiplar qatori** (Bullet 1+0 · Blitz 3+2 · 5+0 · Rapid 10+0 · Cheksiz) — touch va 360 px uchun. "Custom" v1 da yo'q.
   - Darajadagi "1–2 depths / 5+ depths" kabi texnik yozuv **ko'rsatilmaydi**; o'rniga bolaga tushunarli tavsif (masalan "Mashq uchun", "Teng kuch", "Qiyin").
3. **O'yin ekrani** (`ref_01/03/04`): 5-bo'lim maketi.
4. **Promotion** (`hud_promotion_overlay`): piyoda ustuni ustida vertikal 4 dona (Farzin, Rux, Fil, Ot), butun ekranni to'smaydi. Hozir rasm "queen" qatorini tanlangan qilib ko'rsatadi — bizda hech biri oldindan tanlanmaydi.
5. **Game Over** (`hud_gameover_modal`): chiplar — natija (G'alaba/Mag'lubiyat/Durang), sabab (Mot/Pat/Vaqt/…), 2 ko'rsatkich (**Yurishlar**, **Vaqt**), 3 tugma: Qayta o'ynash (brand) · Taxtani ko'rish · Bosh menyu. **"Accuracy" yo'q** (to'liq tahlil kerak, rejada yo'q). Mascot reaksiyasi shu yerda (9-bo'lim). Pastda **saqlash holati** (7-bo'lim).
6. **Pauza qoplamasi:** vkladka yashirinsa soat to'xtaydi (A.9); qaytganda "Davom etish" tugmali qoplama.
7. **Taxtani ko'rish (review):** o'yin tugagach taxta ochiq qoladi, yurishlar tarixi bo'yicha oldinga/orqaga.

## 7. Saqlash holati (LMS kontrakti, referenslarda yo'q — yangi dizayn)

`saveState.attempts[attemptId]` ko'rsatiladi (Game Over modalida, pastki qatorda kichik "chip"):

| Holat | Ko'rinish | Rang |
|---|---|---|
| `idle` | ko'rinmaydi | — |
| `saving` | "Saqlanmoqda…" + spinner | `--text-dim` |
| `queued` | "Navbatda" | `--hard` (amber) |
| `saved` | "Saqlandi" ✓ | `--easy` (yashil) |
| `error` | "Saqlanmadi" + **Qayta yuborish** tugmasi (`onRetrySave`) | `--check` |

Boshlash (start) xatosi ham shu chipda ko'rinadi. Eski tasdiqlanmagan natijalar bosh ekranda kichik ro'yxat sifatida (status + qayta yuborish). `queued`/`saving`/`error` hech qachon "Saqlandi" deb yozilmaydi.

## 8. Komponent holatlari

- **Katak:** oddiy · tanlangan (`--legal` ~30% to'ldirish + kontur) · legal bo'sh (markazda yarim shaffof nuqta, katak ~28%) · legal urish (`--capture` halqa + burchak uchburchaklari) · oxirgi yurish (`--last-move`, ikkala katak) · shoh xavfda (qizil radial nur, `--check`, 1.2 s pulsatsiya).
- **Hint:** `--legal` rangli strelka (2D to'g'ri chiziq/egri), 3 s dan keyin yoki yurishda yo'qoladi.
- **HUD kartasi:** chap — avatar (mascot o'rni), o'rta — ism/daraja + holat chipi ("Siz yurasiz" / "O'ylamoqda…"), o'ng — soat (mono, tabular). Faol karta rangli kontur (`--turn`; AI kartasi daraja rangida). Soat < 10 s da `--check` rangida.
- **Urilgan donalar:** kartada mayda ikonlar + material farqi (`+3`).
- **Tugmalar:** ikon + yorliq; faol (Hint yoqilgan, Ovoz o'chiq) holati; o'chirilgan (AI o'ylayotganda Undo/Hint bloklanadi — xira, `aria-disabled`).
- **SAN panel:** ikki ustun (oq/qora), joriy yurish ajralib turadi (**kontrast tuzatiladi**: ref dagi oq qatorda matn ko'rinmaydi). Tik rejimda bir qatorli gorizontal lenta.
- **Fokus:** PC da klaviatura bilan ko'rinadigan fokus halqasi (`--brand`).

## 9. Junior identiteti: mascot, ikonlar, logo

Manba: `chess_game_assets_pack/{mascot,icons,brand,docs}`. **Eslatma:** bu Bridge Master loyihasi paketidan qisman ko'chirma. `docs/CLAUDE-HANDOFF.md` da tilga olingan `manifest.json`, `integration/` (tokenlar, `strings.uz.json`, `assets.js`), tugma/panel SVG teri (skin) lari va referens skrinshotlar bu yerda **yo'q**. Bridge Master ga xos gaplar (ko'prik, 20 bosqich, fizika) shaxmatga tegishli emas.

### 9.1 Mascot — bitta qahramon, 7 poza
Bitta personaj: **Junior roboti** (krem dubulg'a, to'q sariq quloqchin va vizor, to'q ko'k kozlogda logo, cyan ko'zlar). Uch daraja uchun uch xil mascot **yo'q** — Easy/Normal/Hard farqi avatar atrofidagi **rangli halqa + yorliq** bilan beriladi.

**Rol:** do'stona sparring-sherik va yo'riqchi. G'alaba qozonganda mag'rurlanmaydi: o'yinchi yutsa quvonadi, yutqazsa rag'batlantiradi.

| Fayl (poza) | Shaxmatdagi joyi |
|---|---|
| `mascot-wave` (qo'l silkitadi) | bosh ekran, salomlashish |
| `mascot-idle` (tik turibdi) | AI kartasi avatari (odatiy), kutish |
| `mascot-think` (iyagini ushlagan) | AI "O'ylamoqda…" holati (avatar almashadi + nuqtalar animatsiyasi) |
| `mascot-point` (ko'rsatkich tayoqcha) | Hint (strelka bilan birga qisqa ko'rsatma), qo'llanma |
| `mascot-explain` (qo'llarini yoygan) | Durang, "Pat", qoidani tushuntirish, bo'sh holat |
| `mascot-success` (ikki qo'l tepada) | o'yinchi **g'alaba** qozonganda (Game Over) |
| `mascot-retry` (bosh barmoq) | o'yinchi **mag'lub** bo'lganda — "Qaytadan urinib ko'ring" (aslida rag'bat) |

**Texnik:**
- Manba: 1186×1327 PNG, har biri 0.79–0.94 MB (jami 5.9 MB) — **to'g'ridan-to'g'ri ishlatib bo'lmaydi**. Build da ~256 px eniga kichraytirilib WebP ga o'tkaziladi (taxminiy hajm ~15–25 KB/poza, ~0.15–0.2 MB hammasi — o'lchab tasdiqlanadi).
- Chetida matting qoldig'i (mayda sariq/qizil nuqtalar) ko'rinadi; ≤ 256 px da sezilmaydi, sezilsa build da alfa tozalash (1 px eroziya) qo'shiladi.
- Pozalar orasida 140–220 ms crossfade, animatsiya kadri yo'q; `prefers-reduced-motion` da — oniy almashish.
- Barcha pozalar bir xil tovon chizig'iga tekislanadi (pastki-markaz bo'yicha). Mascot rasmini ko'zguda aks ettirmaymiz (logo kozlogda).
- Avatar o'lchami: HUD ~56–72 px, bosh ekran/Game Over ~180–240 px.
- PvP da ikkala o'yinchi — mascotsiz neytral avatar (ism bosh harfi yoki oddiy siluet); mascot faqat sahifa yo'riqchisi sifatida chetda.

### 9.2 Ikonlar (24 SVG, 64×64, och rangli kontur `#F8FAFF` — qorong'i fon uchun)
Bir uslub: yumaloq uchlar, kontur 5 px. Inline SVG komponent sifatida (`Icon.jsx`), `stroke="currentColor"` ga o'tkaziladi (o'chirilgan/faol holatlar uchun), rangli (sariq) qismlar saqlanadi.

| Maqsad | Ikon |
|---|---|
| Undo | `undo` |
| Hint | `bulb` |
| Ovoz | `sound-on` / `sound-off` |
| Qayta o'ynash | `restart` |
| G'alaba / natija | `trophy`, `star` |
| Pauza / davom etish | `pause` / `play` |
| Tasdiq / yopish / orqaga | `check` / `close` / `back` |
| Ma'lumot / ogohlantirish | `info` / `attention` (saqlash xatosi, shoh xavfi yonida) |
| Taxtani ko'rishda oldinga | `arrow-right`, `redo` |
| Vaqt: Cheksiz | `infinity` |
| **Yo'q — chizish kerak (shu uslubda)** | **Flip, Draw (durang taklifi), Resign (taslim), Sozlamalar (gear), Soat** |
| Yaramaydi | `tools` (kalit/bolg'a), `support` (ko'prik fermasi), `connect`, `layers`, `road`, `gamepad`, `trash` |

### 9.3 Logo
- `brand/junior-logo-original.png` (202×60, **oq fonli**) — asl nusxa, o'zgartirilmaydi. Faqat oq yumaloq "badge" ichida, asl o'lchamda yoki kichikroq: bosh ekran yuqori chap burchagi. Yozuvni o'zimiz teramiz — "aynan logo" deb **chaqirmaymiz**.
- `brand/junior-symbol-redrawn.svg` — qo'lda qayta chizilgan belgi (rasmiy vektor emas). Kichik belgi sifatida ruxsat: yuklanish indikatori, avatar zaxirasi.
- O'yin ekranida logo yo'q (LMS sarlavhasi qo'shilmaydi, A.7).

## 10. Referenslar va LMS kontrakti o'rtasidagi ziddiyatlar

`ref_05` (arxitektura sxemasi) kontraktdan oldingi variant. Quyidagilar **bizda boshqacha**:

| `ref_05` da | Bizda (kontrakt bo'yicha) |
|---|---|
| "PvPC AI WORKER (Web Worker)" | Worker yo'q → `createSearch().step()` bo'laklab (A.3) |
| "Bitboard representation" | 0x88/64-massiv (A.4) |
| "Optional Online WebSocket Duel" | v2 (`fetch`/WebSocket runtime'da yo'q) |
| "Hybrid 3D/2D renderer, 400 ms kamera morfi" | v1 = 2D; 3D — 11-bo'lim |
| Eval bar + "Accuracy" | 12-bo'lim |
| Web-font (Noto Sans va hok.) | faqat tizim shriftlari |
| Profil tugmasi | yo'q |

## 11. 3D rejim — tavsiya

Paketdagi 3D — **tayyor rasmlar**, haqiqiy 3D model emas: donalar old tomondan ko'rinadigan sprite, taxta — izometrik rasm (koordinatalari ichida "pishgan"). Natijada:
- 3D taxtani 180° aylantirish (Auto-Flip) mumkin emas (yozuvlar, soyalar teskari);
- 2D↔3D "kamera morfi" bu rasmlar bilan mumkin emas (faqat so'nish/almashish);
- Izometrik proyeksiya uchun har bir katak koordinatasini rasmga moslash kerak (kalibrovka), donalar chuqurlik bo'yicha tartiblanadi.
- Hajm: 12 dona ~770 KB + 3 taxta ~830 KB → base64 bilan ~2.1 MB qo'shimcha.

**Tavsiya:** v1 — faqat 2D (to'liq, silliq, flip bilan). 3D rejimni v1.1 da "ixtiyoriy ko'rinish" sifatida, faqat Classic Wood taxtasi bilan, flip siz yoki flip da rasm 180° burilishi bilan qo'shish. 3D/2D tugmasi v1 maketida **qoldirilmaydi** (yoki o'chirilgan holda yashiriladi).

## 12. Qaror talab qiladigan narsalar

> **Qaror (2026-12-02):** foydalanuvchi barcha tavsiya etilgan variantlarni qabul qildi (qorong'i uslub, eval bar = material farqi, 3D v1 dan chiqarildi, 3 ta taxta mavzusi, mascot AI kartasida + g'alaba/mag'lubiyatda, `--check` = `#F43F5E`, ikonlarni o'zimiz chizamiz, daraja tavsiflarini men qoralayman). Pastdagi ro'yxat — asl savollar.

1. **Uslub yo'nalishi (asosiy savol).** Chess Origins paketi qorong'i, "jiddiy" sahna uchun chizilgan; Bridge Master handoff'i esa yorqin, o'yinchoqsimon Junior uslubini eslatadi (yashil asosiy tugma, tilla "tanlangan" tugma, binafsha tugma). Referens skrinshotlar yuklanmagani uchun uni ko'ra olmadim.
   - **Tavsiya:** qorong'i sahnani saqlaymiz (taxta va donalar shunga mos chizilgan, kontrast yaxshi), Junior identiteti mascot + to'q sariq aksent + ko'kimtir yuzalar + krem matn orqali.
   - Agar shaxmat Bridge Master bilan **bir xil ko'rinishi** kerak bo'lsa — uning tugma/panel SVG lari, `design-tokens` va UI-style referenslari kerak.
2. **Eval bar:** v1 da nima ko'rsatadi? Tavsiya: **material farqi** (qidiruvsiz, hamma rejimda, tuzoq bermaydi).
3. **3D:** v1 dan chiqarish (tavsiya).
4. **Taxta mavzulari:** uchalasi ham v1 da (tavsiya) yoki faqat Wood.
5. **Mascot roli:** AI kartasida avatar + g'alaba/mag'lubiyatda rag'batlantiruvchi reaksiya (tavsiya, 9.1) yoki faqat bosh ekran/Game Over da.
6. **`--check` rangi:** `#F43F5E` (brend to'q sarig'idan ajralishi uchun) — tasdiqlaysizmi.
7. **Daraja tavsiflari** (3 til) — men qoralayman, siz tasdiqlaysiz.
8. **Yetishmayotgan ikonlar** (Flip, Draw, Resign, Sozlamalar, Soat): shu uslubda o'zim chizaman (tavsiya) yoki sizda tayyori bormi.

## 13. Asset pipeline

> **Holat:** 3-bosqichda `scripts/build-assets.mjs` (`npm run assets`) yozildi: 12 dona (176 px WebP, 63 KB), 4 tekstura, 22 ikon (17 paketdan + 5 o'zimiz chizgan: flip, draw, resign, gear, clock) -> `src/ui/assets/` (repoga qo'shiladi, shuning uchun `npm run build` pack ga ham, `sharp` ga ham muhtoj emas). Mascot (7 poza, 224 px WebP, jami 67 KB) va logo (asl PNG) 8-bosqichda qo'shildi.

- Manba: `chess_game_assets_pack/` (git ga qo'shilishi sizning qaroringiz: ~12 MB, asosan mascot va referenslar). Build ga faqat kerakli fayllar kiradi.
- `scripts/build-assets.mjs` (devDependency `sharp`, faqat build vaqtida): 
  - 2D donalar → 192 px, WebP/PNG-8;
  - mascot → ~256 px WebP (+ ixtiyoriy alfa tozalash);
  - taxta tekstura swatch → ≤ 128 px;
  - ikonlar → `Icon.jsx` (inline SVG, `currentColor`).
- esbuild `loader: { '.webp': 'dataurl', '.png': 'dataurl' }` — rasmlar `dist/chess.jsx` ichiga `data:` URI bo'lib kiradi (tashqi fayl/tarmoq yo'q).
- **Hajm byudjeti:** v1 (2D donalar + mascot + ikonlar + logo) `dist/chess.jsx` ≤ ~1.5 MB (chegara 10 MiB; mobil parse tezligi uchun kichik tutamiz).
- `npm run check` ga qo'shimcha: `data:` dan boshqa tashqi URL (`http(s)://` rasm/skript sifatida) yo'qligi; hajm byudjeti ogohlantirishi.
- Tekshiruv: 360 px va 1280 px skrinshotlari (3 mavzu × tik/keng), mascot pozalari qorong'i fonda.

## 14. Qayta dizayn: "Junior GameLab" uslubi (v1.1)

Oldingi o'yinlar (Block Puzzle, Bridge Master, MathFishing) bilan bir til:
- **Fon:** pastel marjon + lavanda nur dog'lari, xira shaxmat naqshi; qorong'i mavzuda indigo.
- **Kartalar:** oq, 18–28 px radius, 2 px chegara + pastki qirra (`--edge`), yumshoq soya.
- **Tugmalar (qalin 3D):** 2 px chegara + 4 px pastki qirra, bosilganda 3 px cho'kadi. Oddiy = oq, asosiy = binafsha (`--violet`), bosh CTA ("O'yinni boshlash", "Qayta o'ynash") = Junior to'q sarig'i (`--brand`).
- **Taxta:** standart `cream` (krem / karamel kataklar, krem ramka, indigo asos); `royal` (lavanda), wood / marble / cyber ixtiyoriy. Qonuniy yurish nuqtalari yashil.
- **Murabbiy:** robot + nutq pufagi (holatga qarab poza va matn: "Sening navbating", "Men o'ylayapman…", "Shoh xavf ostida!").
- **Natija oynasi:** robot + kubok + tanga, 1–3 yulduz, konfetti (g'alaba), yurishlar/vaqt sanash animatsiyasi.
- **Animatsiyalar:** dona sirpanib qo'nadi, urishda halqa, faol o'yinchi pulsi, soat past vaqtda urishi, shoh xavfida karta silkinishi. Kirish animatsiyalari faqat shaffoflik (bosish koordinatalari siljimasligi uchun). `prefers-reduced-motion` da hammasi o'chadi.
- **Bezak assetlari:** `GameLab_Final_Design_Package/04_Assets/3D` (kubok, tanga, kristall, sovg'a) → `npm run assets` → `src/ui/assets/art/` (manba papka repoga kirmaydi).

### 14.1 Kirish va o'yin ekrani maketlari (asosiy konsepsiya)
- **Kirish:** ikki katta rejim kartasi (Duel / AI ga qarshi), tanlangani to'q sariq chegara; pastda bitta panel (vaqt, rang, daraja, 3D/2D, ovoz), o'ng ustunda to'q sariq "O'yinni boshlash".
- **O'yin (keng):** yuqori panel = logotip | robot + "Junior Chess" + rejim nishoni | ovoz, mavzu, Menyu. Chapda vertikal baho chizig'i (+N yashil nishon), markazda taxta, o'ngda AI kartasi (binafsha chegara) → "Yurishlar tarixi" → o'yinchi kartasi (to'q sariq chegara) → amallar qatori ("3D / 2D", Orqaga, Maslahat (yashil), Burish, Taslim).
- **Donalar:** standart 3D (satin) to'plami, "3D / 2D" tugmasi bilan 2D ga almashadi (`src/ui/pieces.js`). Maketdagi izometrik taxta takrorlanmaydi — tekis (yuqoridan) ko'rinish.
