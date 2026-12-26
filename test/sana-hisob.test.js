import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  addDays, age, daysBetween, daysInMonth, diff, formatDate, formatPeriod, formatUz,
  parseDate, periodBetween, weekdayName,
} from '../src/index.js';

const cli = join(dirname(fileURLToPath(import.meta.url)), '..', 'cli.js');

function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
}

test('sana tahlili va formatlash', () => {
  assert.equal(formatDate(parseDate('2026-12-24')), '2026-12-24');
  assert.equal(formatDate('2027-01-03'), '2027-01-03');
  assert.equal(weekdayName('2026-12-24'), 'Payshanba');
  assert.equal(weekdayName('2027-01-01'), 'Juma');
  assert.equal(formatUz('2026-12-24'), '24-dekabr 2026-yil, Payshanba');
  assert.equal(formatUz('2026-03-08'), '8-mart 2026-yil, Yakshanba');
});

test('noto\'g\'ri sanalar rad etiladi', () => {
  assert.throws(() => parseDate('2026-02-29'), RangeError);
  assert.throws(() => parseDate('2026-13-01'), RangeError);
  assert.throws(() => parseDate('24.12.2026'), RangeError);
  assert.throws(() => parseDate(''), RangeError);
  assert.throws(() => parseDate(20261224), TypeError);
  assert.throws(() => parseDate(new Date('x')), RangeError);
});

test('kabisa yili va oy kunlari', () => {
  assert.equal(daysInMonth(2024, 2), 29);
  assert.equal(daysInMonth(2026, 2), 28);
  assert.equal(daysInMonth(2000, 2), 29);
  assert.equal(daysInMonth(1900, 2), 28);
  assert.equal(daysInMonth(2026, 12), 31);
  assert.equal(formatDate(parseDate('2024-02-29')), '2024-02-29');
});

test('ikki sana orasidagi kunlar', () => {
  assert.equal(daysBetween('2026-12-24', '2027-01-01'), 8);
  assert.equal(daysBetween('2027-01-01', '2026-12-24'), 8);
  assert.equal(daysBetween('2026-12-24', '2026-12-24'), 0);
  assert.equal(daysBetween('2024-02-28', '2024-03-01'), 2);
  assert.equal(daysBetween('2026-02-28', '2026-03-01'), 1);
});

test('kunga kun qo\'shish va ayirish', () => {
  assert.equal(formatDate(addDays('2026-12-24', 10)), '2027-01-03');
  assert.equal(formatDate(addDays('2026-12-24', -24)), '2026-11-30');
  assert.equal(formatDate(addDays('2024-02-28', 1)), '2024-02-29');
  assert.equal(formatDate(addDays('2026-12-24', 0)), '2026-12-24');
  assert.equal(formatDate(addDays('2026-01-01', -1)), '2025-12-31');
  assert.throws(() => addDays('2026-12-24', 1.5), TypeError);
  assert.throws(() => addDays('2026-12-24', '10'), TypeError);
});

test('kalendar davri va yosh', () => {
  assert.deepEqual(age('2000-05-15', '2026-12-24'), { years: 26, months: 7, days: 9 });
  assert.deepEqual(age('2026-12-24', '2026-12-24'), { years: 0, months: 0, days: 0 });
  assert.deepEqual(age('2000-05-16', '2026-12-24'), { years: 26, months: 7, days: 8 });
  assert.deepEqual(age('2026-12-23', '2026-12-24'), { years: 0, months: 0, days: 1 });
});

test('oy oxiridagi sanalar to\'g\'ri hisoblanadi', () => {
  assert.deepEqual(periodBetween('2000-01-31', '2000-03-01'), { years: 0, months: 1, days: 1 });
  assert.deepEqual(periodBetween('2000-01-31', '2000-02-29'), { years: 0, months: 1, days: 0 });
  assert.deepEqual(periodBetween('2026-01-31', '2026-03-01'), { years: 0, months: 1, days: 1 });
  assert.deepEqual(periodBetween('2026-12-24', '2027-01-01'), { years: 0, months: 0, days: 8 });
  assert.throws(() => periodBetween('2027-01-01', '2026-12-24'), RangeError);
});

test('formatPeriod matni', () => {
  assert.equal(formatPeriod({ years: 26, months: 7, days: 9 }), '26 yil, 7 oy, 9 kun');
});

test('diff sanalarni tartibga soladi', () => {
  assert.deepEqual(diff('2027-01-01', '2026-12-24'), diff('2026-12-24', '2027-01-01'));
  assert.deepEqual(diff('2026-12-24', '2027-01-01'), {
    from: '2026-12-24',
    to: '2027-01-01',
    days: 8,
    weeks: 1,
    remainderDays: 1,
    period: { years: 0, months: 0, days: 8 },
  });
});

test('CLI: ikki sana farqi', () => {
  const r = run('2026-12-24', '2027-01-01');
  assert.equal(r.status, 0);
  assert.equal(r.stdout, 'Kunlar: 8\nHafta: 1 hafta 1 kun\nKalendar: 0 yil, 0 oy, 8 kun\n');
  const j = run('-j', '2026-12-24', '2027-01-01');
  assert.equal(j.status, 0);
  assert.equal(JSON.parse(j.stdout).days, 8);
  assert.deepEqual(JSON.parse(j.stdout).period, { years: 0, months: 0, days: 8 });
});

test('CLI: kunga kun qo\'shish va ayirish', () => {
  const plus = run('2026-12-24', '+10');
  assert.equal(plus.status, 0);
  assert.equal(plus.stdout, '2026-12-24 +10 kun = 2027-01-03 (Yakshanba)\n');
  const minus = run('2026-12-24', '-24');
  assert.equal(minus.status, 0);
  assert.equal(minus.stdout, '2026-12-24 -24 kun = 2026-11-30 (Dushanba)\n');
  const j = run('--json', '2026-12-24', '+10');
  assert.deepEqual(JSON.parse(j.stdout), {
    from: '2026-12-24', days: 10, result: '2027-01-03', weekday: 'Yakshanba',
  });
});

test('CLI: yosh hisoblash', () => {
  const r = run('--yosh', '2000-05-15', '--sana', '2026-12-24');
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "Tug'ilgan sana: 2000-05-15\nSana: 24-dekabr 2026-yil, Payshanba\nYosh: 26 yil, 7 oy, 9 kun\n");
  const j = run('--yosh', '2000-05-15', '--sana', '2026-12-24', '-j');
  assert.deepEqual(JSON.parse(j.stdout), {
    birth: '2000-05-15', on: '2026-12-24', years: 26, months: 7, days: 9,
  });
  const pos = run('--yosh', '2000-05-15', '2026-12-24');
  assert.equal(pos.status, 0);
  assert.match(pos.stdout, /Yosh: 26 yil, 7 oy, 9 kun/);
});

test('CLI: yordam, versiya va xatolar', () => {
  assert.equal(run('--help').status, 0);
  assert.match(run('--help').stdout, /sana-hisob 1\.0\.0/);
  assert.equal(run('--version').stdout, '1.0.0\n');
  const bad = run('2026-02-30', '2026-03-01');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /^Xato: Noto'g'ri sana/);
  const opts = run('--nomalum');
  assert.equal(opts.status, 1);
  assert.match(opts.stderr, /noma'lum opsiya/);
  const few = run('2026-12-24');
  assert.equal(few.status, 1);
  assert.match(few.stderr, /^Xato: /);
  const yoshBad = run('--yosh');
  assert.equal(yoshBad.status, 1);
  const back = run('--yosh', '2027-01-01', '--sana', '2026-12-24');
  assert.equal(back.status, 1);
  assert.match(back.stderr, /oldin bo'lishi mumkin emas/);
});
