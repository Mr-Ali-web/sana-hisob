#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import {
  addDays, age, diff, formatDate, formatPeriod, formatUz, parseDate, today, weekdayName,
} from './src/index.js';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

function help() {
  console.log(`sana-hisob ${pkg.version} — sana kalkulyatori

Foydalanish:
  sana-hisob <sana1> <sana2>                 ikki sana orasidagi kunlar farqi
  sana-hisob <sana> +<kun> | -<kun>          kunga kun qo'shish yoki ayirish
  sana-hisob --yosh <tug'ilgan> [--sana <sana>]  yoshni yil, oy, kun hisobida

Sanalar YYYY-MM-DD ko'rinishida beriladi (masalan, 2026-12-24).
--sana berilmasa, bugungi kun (UTC) olinadi.

Opsiyalar:
  -j, --json        natijani JSON qilib chiqarish
  -h, --help        yordam
  -v, --version     versiya

Misollar:
  sana-hisob 2026-12-24 2027-01-01          kunlar farqi
  sana-hisob 2026-12-24 +10                 kunga 10 kun qo'shish
  sana-hisob --yosh 2000-05-15 --sana 2026-12-24   yosh`);
}

function fail(message) {
  console.error(`Xato: ${message}`);
  process.exitCode = 1;
}

function isShift(arg) {
  return /^[+-]\d+$/.test(arg);
}

function main() {
  const args = process.argv.slice(2);
  let json = false;
  let yosh = false;
  let on = null;
  let endOptions = false;
  const positional = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!endOptions && arg === '--') {
      endOptions = true;
      continue;
    }
    if (!endOptions && (arg === '-h' || arg === '--help')) {
      help();
      return;
    }
    if (!endOptions && (arg === '-v' || arg === '--version')) {
      console.log(pkg.version);
      return;
    }
    if (!endOptions && (arg === '-j' || arg === '--json')) {
      json = true;
      continue;
    }
    if (!endOptions && arg === '--yosh') {
      yosh = true;
      continue;
    }
    if (!endOptions && arg === '--sana') {
      on = args[i + 1];
      if (on === undefined) {
        fail('--sana uchun sana kerak');
        return;
      }
      i += 1;
      continue;
    }
    if (!endOptions && arg.startsWith('-') && !isShift(arg)) {
      fail(`noma'lum opsiya: ${arg}`);
      return;
    }
    positional.push(arg);
  }

  if (yosh) {
    if (on === null && positional.length === 2) {
      on = positional[1];
      positional.length = 1;
    }
    if (positional.length !== 1) {
      fail("--yosh uchun bitta tug'ilgan sana kerak");
      return;
    }
    try {
      const birth = positional[0];
      const reference = on === null ? today() : on;
      const period = age(birth, reference);
      if (json) {
        console.log(JSON.stringify({
          birth: formatDate(parseDate(birth)),
          on: formatDate(parseDate(reference)),
          ...period,
        }, null, 2));
      } else {
        console.log(`Tug'ilgan sana: ${formatDate(parseDate(birth))}`);
        console.log(`Sana: ${formatUz(reference)}`);
        console.log(`Yosh: ${formatPeriod(period)}`);
      }
    } catch (error) {
      fail(error.message);
    }
    return;
  }

  if (on !== null) {
    fail('--sana faqat --yosh bilan ishlatiladi');
    return;
  }

  if (positional.length !== 2) {
    fail('ikki sana yoki sana va +N/-N bering (yordam: sana-hisob --help)');
    return;
  }

  try {
    const [first, second] = positional;
    if (isShift(second)) {
      const days = Number(second);
      const result = addDays(first, days);
      if (json) {
        console.log(JSON.stringify({
          from: formatDate(parseDate(first)),
          days,
          result: formatDate(result),
          weekday: weekdayName(result),
        }, null, 2));
      } else {
        const sign = days >= 0 ? '+' : '';
        console.log(`${formatDate(parseDate(first))} ${sign}${days} kun = ${formatDate(result)} (${weekdayName(result)})`);
      }
      return;
    }

    const d = diff(first, second);
    if (json) {
      console.log(JSON.stringify(d, null, 2));
    } else {
      console.log(`Kunlar: ${d.days}`);
      console.log(`Hafta: ${d.weeks} hafta ${d.remainderDays} kun`);
      console.log(`Kalendar: ${formatPeriod(d.period)}`);
    }
  } catch (error) {
    fail(error.message);
  }
}

main();
