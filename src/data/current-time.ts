import { getPeriod, hourLabel, tariffs, type Period } from './tariffs.ts';

export const timeZone = 'Europe/Madrid';
const hourMs = 60 * 60 * 1000;
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dayNames = ['понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу', 'воскресенье'];
const localFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone, weekday: 'short', day: 'numeric', month: 'long',
});

export function getValenciaTime(date: Date) {
  const parts = Object.fromEntries(localFormatter.formatToParts(date).map(({ type, value }) => [type, value]));
  return {
    dayIndex: weekdays.indexOf(parts.weekday),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    clock: `${parts.hour}:${parts.minute}`,
  };
}

function findNext(date: Date, matches: (period: Period) => boolean): Date {
  // Walk real instants, so the extra/missing hour at DST changes is counted correctly.
  const firstHour = Math.floor(date.getTime() / hourMs) * hourMs + hourMs;
  for (let offset = 0; offset < 72; offset++) {
    const candidate = new Date(firstHour + offset * hourMs);
    const local = getValenciaTime(candidate);
    if (matches(getPeriod(local.dayIndex, local.hour))) return candidate;
  }
  throw new Error('No tariff transition in the weekly schedule');
}

export function describeTime(date: Date, now: Date): string {
  const local = getValenciaTime(date);
  const today = getValenciaTime(now);
  if (local.dateKey === today.dateKey) return `сегодня в ${local.clock}`;
  const tomorrow = new Date(`${today.dateKey}T00:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  if (local.dateKey === tomorrow.toISOString().slice(0, 10)) return `завтра в ${local.clock}`;
  return `в ${dayNames[local.dayIndex]} в ${local.clock}`;
}

export function getCurrentTariff(now: Date = new Date()) {
  const local = getValenciaTime(now);
  const period = getPeriod(local.dayIndex, local.hour);
  let start = local.hour;
  let end = local.hour + 1;
  while (start > 0 && getPeriod(local.dayIndex, start - 1) === period) start--;
  while (end < 24 && getPeriod(local.dayIndex, end) === period) end++;
  const nextChange = findNext(now, (candidate) => candidate !== period);
  const nextLocal = getValenciaTime(nextChange);
  const upcoming = (Object.keys(tariffs) as Period[])
    .filter((candidate) => candidate !== period)
    .map((candidate) => {
      const date = findNext(now, (value) => value === candidate);
      return { period: candidate, date, minutes: Math.ceil((date.getTime() - now.getTime()) / 60000) };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  return {
    ...local,
    period,
    dateLabel: dateFormatter.format(now),
    range: `${hourLabel(start)}–${hourLabel(end)}`,
    progress: (local.minute + now.getUTCSeconds() / 60) / 60,
    nextChange,
    nextPeriod: getPeriod(nextLocal.dayIndex, nextLocal.hour),
    minutesUntilChange: Math.ceil((nextChange.getTime() - now.getTime()) / 60000),
    nextCheap: period === 'cheap' ? null : findNext(now, (candidate) => candidate === 'cheap'),
    upcoming,
  };
}

export function durationLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} ч` : '', rest ? `${rest} мин` : ''].filter(Boolean).join(' ') || 'меньше минуты';
}
