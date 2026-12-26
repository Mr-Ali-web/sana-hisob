const DAY_MS = 86400000;

export const WEEKDAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

export const MONTHS = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr',
];

function pad(n) {
  return String(n).padStart(2, '0');
}

export function daysInMonth(year, month) {
  const date = new Date(0);
  date.setUTCFullYear(year, month, 0);
  return date.getUTCDate();
}

function partsOf(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) throw new RangeError("Noto'g'ri sana: yaroqsiz Date");
    return { y: value.getUTCFullYear(), m: value.getUTCMonth() + 1, d: value.getUTCDate() };
  }
  if (typeof value !== 'string') {
    throw new TypeError("Sana 'YYYY-MM-DD' matni yoki Date bo'lishi kerak");
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) {
    throw new RangeError(`Noto'g'ri sana: "${value}" (YYYY-MM-DD ko'rinishida bo'lishi kerak)`);
  }
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) {
    throw new RangeError(`Noto'g'ri sana: "${value}"`);
  }
  return { y, m, d };
}

function utcDate(y, m, d) {
  const date = new Date(0);
  date.setUTCFullYear(y, m - 1, d);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function dayNumber(parts) {
  return Math.floor(utcDate(parts.y, parts.m, parts.d).getTime() / DAY_MS);
}

function compareParts(a, b) {
  return a.y - b.y || a.m - b.m || a.d - b.d;
}

function addMonthsClamped(parts, months) {
  const total = parts.y * 12 + (parts.m - 1) + months;
  const y = Math.floor(total / 12);
  const m = total - y * 12 + 1;
  return { y, m, d: Math.min(parts.d, daysInMonth(y, m)) };
}

export function parseDate(value) {
  const { y, m, d } = partsOf(value);
  return utcDate(y, m, d);
}

export function formatDate(value) {
  const { y, m, d } = partsOf(value);
  return `${String(y).padStart(4, '0')}-${pad(m)}-${pad(d)}`;
}

export function today() {
  return parseDate(formatDate(new Date()));
}

export function daysBetween(from, to) {
  return Math.abs(dayNumber(partsOf(to)) - dayNumber(partsOf(from)));
}

export function addDays(value, days) {
  if (!Number.isInteger(days)) throw new TypeError("Kunlar soni butun son bo'lishi kerak");
  const { y, m, d } = partsOf(value);
  return utcDate(y, m, d + days);
}

export function weekdayName(value) {
  return WEEKDAYS[parseDate(value).getUTCDay()];
}

export function formatUz(value) {
  const { y, m, d } = partsOf(value);
  return `${d}-${MONTHS[m - 1]} ${y}-yil, ${weekdayName(utcDate(y, m, d))}`;
}

export function periodBetween(from, to) {
  const a = partsOf(from);
  const b = partsOf(to);
  if (compareParts(a, b) > 0) {
    throw new RangeError('Tugash sanasi boshlanish sanasidan oldin bo\'lishi mumkin emas');
  }
  let months = (b.y - a.y) * 12 + (b.m - a.m);
  let anchor = addMonthsClamped(a, months);
  if (compareParts(anchor, b) > 0) {
    months -= 1;
    anchor = addMonthsClamped(a, months);
  }
  const days = dayNumber(b) - dayNumber(anchor);
  return { years: Math.floor(months / 12), months: months % 12, days };
}

export function age(birth, on = today()) {
  return periodBetween(birth, on);
}

export function formatPeriod(period) {
  return `${period.years} yil, ${period.months} oy, ${period.days} kun`;
}

export function diff(from, to) {
  const a = partsOf(from);
  const b = partsOf(to);
  const first = compareParts(a, b) <= 0 ? a : b;
  const second = compareParts(a, b) <= 0 ? b : a;
  const days = dayNumber(second) - dayNumber(first);
  const fromText = formatDate(utcDate(first.y, first.m, first.d));
  const toText = formatDate(utcDate(second.y, second.m, second.d));
  return {
    from: fromText,
    to: toText,
    days,
    weeks: Math.floor(days / 7),
    remainderDays: days % 7,
    period: periodBetween(fromText, toText),
  };
}
