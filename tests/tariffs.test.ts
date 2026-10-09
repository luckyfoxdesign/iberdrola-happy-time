import assert from 'node:assert/strict';
import test from 'node:test';
import { getPeriod, hourLabel } from '../src/data/tariffs.ts';
import { getValenciaTime, getCurrentTariff, describeTime } from '../src/data/current-time.ts';

test('weekday transitions preserve the supplied 2.0TD schedule', () => {
  const boundaries = [
    [0, 'cheap'], [7, 'cheap'], [8, 'mid'], [9, 'mid'],
    [10, 'high'], [13, 'high'], [14, 'mid'], [17, 'mid'],
    [18, 'high'], [21, 'high'], [22, 'mid'], [23, 'mid'],
  ] as const;
  for (let day = 0; day < 5; day++) {
    for (const [hour, expected] of boundaries) assert.equal(getPeriod(day, hour), expected);
  }
});

test('both weekend days use Valle for all 24 hours', () => {
  for (const day of [5, 6]) {
    for (let hour = 0; hour < 24; hour++) assert.equal(getPeriod(day, hour), 'cheap');
  }
});

test('the final hourly interval ends at 24:00', () => {
  assert.equal(hourLabel(0), '00:00');
  assert.equal(hourLabel(24), '24:00');
});

test('Valencia clock uses Madrid winter and summer offsets', () => {
  assert.equal(getValenciaTime(new Date('2026-01-05T08:30:00Z')).clock, '09:30');
  assert.equal(getValenciaTime(new Date('2026-07-07T08:30:00Z')).clock, '10:30');
});

test('current period and next cheap time change at the Valencia boundary', () => {
  const before = getCurrentTariff(new Date('2026-07-07T07:59:59Z'));
  assert.equal(before.period, 'mid');
  assert.equal(before.range, '08:00–10:00');
  assert.equal(before.minutesUntilChange, 1);
  assert.equal(before.nextChange.toISOString(), '2026-07-07T08:00:00.000Z');
  const after = getCurrentTariff(new Date('2026-07-07T08:00:00Z'));
  assert.equal(after.period, 'high');
  assert.equal(after.range, '10:00–14:00');
  assert.equal(after.nextCheap?.toISOString(), '2026-07-07T22:00:00.000Z');
});

test('local midnight changes weekday and moves the marker onto the weekend', () => {
  const before = getCurrentTariff(new Date('2026-07-10T21:59:00Z'));
  const after = getCurrentTariff(new Date('2026-07-10T22:00:00Z'));
  assert.equal(before.dayIndex, 4);
  assert.equal(before.period, 'mid');
  assert.equal(after.dayIndex, 5);
  assert.equal(after.clock, '00:00');
  assert.equal(after.period, 'cheap');
  assert.equal(after.range, '00:00–24:00');
  assert.equal(after.nextChange.toISOString(), '2026-07-13T06:00:00.000Z');
});

test('weekend countdown includes the missing and repeated DST hours', () => {
  const spring = getCurrentTariff(new Date('2026-03-28T23:30:00Z'));
  assert.equal(spring.nextChange.toISOString(), '2026-03-30T06:00:00.000Z');
  assert.equal(spring.minutesUntilChange, 1830);
  const autumn = getCurrentTariff(new Date('2026-10-24T22:30:00Z'));
  assert.equal(autumn.nextChange.toISOString(), '2026-10-26T07:00:00.000Z');
  assert.equal(autumn.minutesUntilChange, 1950);
  const first = getCurrentTariff(new Date('2026-10-25T00:30:00Z'));
  const second = getCurrentTariff(new Date('2026-10-25T01:30:00Z'));
  assert.equal(first.clock, '02:30');
  assert.equal(second.clock, '02:30');
  assert.equal(first.minutesUntilChange - second.minutesUntilChange, 60);
});

test('next-period labels distinguish today, tomorrow and Monday', () => {
  const now = new Date('2026-07-10T14:30:00Z');
  assert.equal(describeTime(new Date('2026-07-10T16:00:00Z'), now), 'сегодня в 18:00');
  assert.equal(describeTime(new Date('2026-07-10T22:00:00Z'), now), 'завтра в 00:00');
  assert.equal(describeTime(new Date('2026-07-13T06:00:00Z'), now), 'в понедельник в 08:00');
});

test('upcoming tariff countdowns follow real schedule order', () => {
  const afternoon = getCurrentTariff(new Date('2026-07-10T13:46:00Z'));
  assert.deepEqual(afternoon.upcoming.map(({ period, minutes }) => [period, minutes]), [
    ['high', 134], ['cheap', 494],
  ]);
  const evening = getCurrentTariff(new Date('2026-07-07T21:30:00Z'));
  assert.deepEqual(evening.upcoming.map(({ period, minutes }) => [period, minutes]), [
    ['cheap', 30], ['high', 630],
  ]);
});
