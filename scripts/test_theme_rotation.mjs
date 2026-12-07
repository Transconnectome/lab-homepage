// Checks the weekly design rotation in src/lib/theme.mjs.
import assert from 'node:assert/strict';
import { THEMES, EPOCH_UTC_MS, themeForDate, resolveTheme } from '../src/lib/theme.mjs';

const at = (iso) => new Date(iso);

// The epoch is Monday 00:00 KST.
assert.equal(new Date(EPOCH_UTC_MS).toISOString(), '2026-12-06T15:00:00.000Z');

// Week of 2026-12-07 shows F, the next week E, then F again.
assert.equal(themeForDate(at('2026-12-07T00:00:00+09:00')), 'f');
assert.equal(themeForDate(at('2026-12-13T23:59:59+09:00')), 'f');
assert.equal(themeForDate(at('2026-12-14T00:00:00+09:00')), 'e');
assert.equal(themeForDate(at('2026-12-20T23:59:59+09:00')), 'e');
assert.equal(themeForDate(at('2026-12-21T00:00:00+09:00')), 'f');

// Dates before the epoch keep alternating instead of breaking.
assert.equal(themeForDate(at('2026-12-06T23:59:59+09:00')), 'e');
assert.equal(themeForDate(at('2026-11-30T00:00:00+09:00')), 'e');
assert.equal(themeForDate(at('2026-11-23T00:00:00+09:00')), 'f');

// Consecutive weeks always differ, across a year with 53 ISO weeks (2026)
// and over several years.
let previous = themeForDate(at('2026-12-07T12:00:00+09:00'));
for (let week = 1; week < 52 * 5; week += 1) {
  const current = themeForDate(new Date(EPOCH_UTC_MS + week * 7 * 864e5 + 12 * 3600e3));
  assert.notEqual(current, previous, `week ${week} repeats ${previous}`);
  previous = current;
}

// Every day of a week maps to the same look.
for (let day = 0; day < 7; day += 1) {
  assert.equal(themeForDate(new Date(EPOCH_UTC_MS + day * 864e5)), 'f');
}

// SITE_THEME pins a look; empty means rotate; anything else is an error.
const monday = at('2026-12-14T09:00:00+09:00');
assert.equal(resolveTheme({ SITE_THEME: 'f' }, monday), 'f');
assert.equal(resolveTheme({ SITE_THEME: ' E ' }, monday), 'e');
assert.equal(resolveTheme({ SITE_THEME: '' }, monday), 'e');
assert.equal(resolveTheme({}, monday), 'e');
assert.throws(() => resolveTheme({ SITE_THEME: 'g' }, monday), /SITE_THEME/);

assert.deepEqual([...THEMES].sort(), ['e', 'f']);
console.log('theme rotation: all checks passed');
