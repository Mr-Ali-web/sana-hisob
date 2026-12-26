# sana-hisob

Sana kalkulyatori: ikki sana orasidagi kunlar farqi, kunga kun qo'shish yoki ayirish va yoshni yil, oy, kun hisobida chiqarish. CLI, kutubxona va bitta HTML sahifadan iborat. Tashqi bog'liqlik yo'q, Node.js 18+ da ishlaydi.

Sanalar `YYYY-MM-DD` ko'rinishida beriladi va UTC kalendari bo'yicha hisoblanadi (vaqt zonasi ta'sir qilmaydi). Hafta va oy nomlari o'zbekcha: `Dushanba` ... `Yakshanba`, `yanvar` ... `dekabr`.

## Birinchi ishga tushirish

```bash
git clone https://github.com/Mr-Ali-web/sana-hisob.git
cd sana-hisob
node cli.js 2026-12-24 2027-01-01
```

Natija:

```text
Kunlar: 8
Hafta: 1 hafta 1 kun
Kalendar: 0 yil, 0 oy, 8 kun
```

Butun dunyo bo'ylab o'rnatish shart emas — `node cli.js` yoki `npm link` yetarli (`sana-hisob` buyrug'i paydo bo'ladi).

## CLI

```bash
node cli.js <sana1> <sana2>                         # ikki sana orasidagi farq
node cli.js <sana> +<kun> | -<kun>                  # kunga kun qo'shish yoki ayirish
node cli.js --yosh <tug'ilgan> [--sana <sana>]      # yosh hisoblash
```

Misollar (chiqish haqiqiy):

```text
$ node cli.js 2026-12-24 2027-01-01
Kunlar: 8
Hafta: 1 hafta 1 kun
Kalendar: 0 yil, 0 oy, 8 kun

$ node cli.js 2026-12-24 +10
2026-12-24 +10 kun = 2027-01-03 (Yakshanba)

$ node cli.js 2026-12-24 -24
2026-12-24 -24 kun = 2026-11-30 (Dushanba)

$ node cli.js --yosh 2000-05-15 --sana 2026-12-24
Tug'ilgan sana: 2000-05-15
Sana: 24-dekabr 2026-yil, Payshanba
Yosh: 26 yil, 7 oy, 9 kun
```

`--json` (yoki `-j`) natijani JSON qilib chiqaradi:

```text
$ node cli.js --json 2026-12-24 2027-01-01
{
  "from": "2026-12-24",
  "to": "2027-01-01",
  "days": 8,
  "weeks": 1,
  "remainderDays": 1,
  "period": {
    "years": 0,
    "months": 0,
    "days": 8
  }
}
```

Xulosa va opsiyalar:

| Opsiya | Ma'nosi |
| --- | --- |
| `<sana1> <sana2>` | Ikki sana orasidagi kunlar farqi (qaysi sana oldin bo'lishidan qat'i nazar musbat son) |
| `<sana> +N` / `<sana> -N` | Sanaga N kun qo'shish yoki ayirish |
| `--yosh` | Yoshni `yil, oy, kun` ko'rinishida hisoblash |
| `--sana <sana>` | `--yosh` uchun qaysi sanaga hisoblash (berilmasa — bugungi kun, UTC) |
| `-j`, `--json` | Natijani JSON qilib chiqarish |
| `-h`, `--help` | Yordam |
| `-v`, `--version` | Versiya |

Xatolarda xabar `Xato: ...` ko'rinishida stderr'ga chiqadi va chiqish kodi 1 bo'ladi. Noto'g'ri sana (masalan, `2026-02-30`), noma'lum opsiya yoki tug'ilgan sana qaysi sanadan keyin bo'lsa, xato beriladi.

## Kutubxona

```js
import { addDays, age, diff, daysBetween, formatDate, formatUz, formatPeriod, weekdayName } from './src/index.js';

diff('2026-12-24', '2027-01-01').days;      // 8
formatDate(addDays('2026-12-24', 10));      // "2027-01-03"
const p = age('2000-05-15', '2026-12-24');
formatPeriod(p);                            // "26 yil, 7 oy, 9 kun"
formatUz('2026-12-24');                     // "24-dekabr 2026-yil, Payshanba"
```

Asosiy funksiyalar:

| Funksiya | Qaytaradi |
| --- | --- |
| `parseDate(sana)` | UTC yarim kechadagi `Date` obyekti; sana noto'g'ri bo'lsa xato tashlaydi |
| `formatDate(sana)` | `YYYY-MM-DD` matni |
| `daysBetween(a, b)` | Ikki sana orasidagi kunlar soni (musbat, butun son) |
| `addDays(sana, n)` | `n` kun qo'shilgan yoki ayirilgan yangi `Date` |
| `weekdayName(sana)` | Hafta kuni nomi (`Dushanba` ... `Yakshanba`) |
| `formatUz(sana)` | `24-dekabr 2026-yil, Payshanba` ko'rinishidagi matn |
| `periodBetween(a, b)` | `{ years, months, days }` — `b` sanasi `a` dan oldin bo'lsa xato tashlaydi |
| `age(tugilgan, sana)` | `{ years, months, days }`; `sana` berilmasa bugungi kun (UTC) |
| `formatPeriod(p)` | `26 yil, 7 oy, 9 kun` matni |
| `diff(a, b)` | `{ from, to, days, weeks, remainderDays, period }`; sanalarni o'zi tartibga soladi |
| `daysInMonth(yil, oy)` | Oy kunlari soni (kabisa yilini hisobga oladi) |
| `today()` | Bugungi sana (UTC) `Date` sifatida |

### Hisoblash qoidalari

- Kabisa yillari to'g'ri hisoblanadi: `2024-02-29` mavjud, `2026-02-29` xato beradi.
- `addDays` oddiy taqvim qo'shishi: `2024-02-28 + 1` = `2024-02-29`, `2026-01-01 - 1` = `2025-12-31`.
- Oy oxiridagi sanalarda `periodBetween` qisqartirilgan oydan foydalanadi: `2000-01-31` dan `2000-03-01` gacha — `0 yil, 1 oy, 1 kun`.
- Sana matni `YYYY-MM-DD` bo'lishi shart; boshqa formatlar xato beradi.

## Brauzer sahifasi

```bash
node server.js
```

So'ng brauzerda `http://localhost:4173` ni oching (portni o'zgartirish uchun `PORT=3000 node server.js`). Sahifada uchta bo'lim bor: ikki sana orasidagi farq, kunga kun qo'shish/ayirish va yosh hisoblash. Barcha hisoblar brauzerda `src/index.js` orqali bajariladi, server faqat fayllarni beradi.

## Testlar

```bash
npm test
```

Testlar `node:test` bilan yozilgan va kutubxona hamda CLI'ni tekshiradi.

## Litsenziya

MIT
