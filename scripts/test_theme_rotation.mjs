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

// The two colour blocks in global.css are the whole design difference in
// colour. Freeze them: theme E must stay main's Option E palette (f51e6c4) and
// theme F the Option F palette (756d4bd).
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
const block = (selector) => {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `missing ${selector} block`);
  const body = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--c-([a-z0-9-]+):\s*(\d+) (\d+) (\d+);/g)]
    .map(([, name, r, g, b]) => [name, '#' + [r, g, b].map((v) => Number(v).toString(16).padStart(2, '0')).join('').toUpperCase()]));
};
const FROZEN = {
  e: { paper: '#FAF9F6', ink: '#1C1917', 'ink-soft': '#44403C', 'ink-faint': '#57534E',
    'lab-50': '#ECFEFF', 'lab-100': '#CFFAFE', 'lab-600': '#0891B2', 'lab-700': '#0E7490', 'lab-800': '#155E75', 'lab-900': '#164E63',
    camel: '#9E2424', 'camel-dark': '#801818', 'camel-deep': '#801818', 'camel-soft': '#F2EFE9',
    surface: '#FFFFFF', 'surface-subtle': '#FAF9F6', line: '#E7E5E4', 'line-subtle': '#F0ECE4', wash: '#F0ECE4',
    oxblood: '#801818', 'oxblood-light': '#9E2424', 'oxblood-muted': '#A33838', 'oxblood-soft': '#F2EFE9' },
  f: { paper: '#F7F5F0', ink: '#1D1C1A', 'ink-soft': '#524E48', 'ink-faint': '#5E5A53',
    'lab-50': '#F7F1E9', 'lab-100': '#EFE4D4', 'lab-600': '#9A7752', 'lab-700': '#7A5B39', 'lab-800': '#634A2E', 'lab-900': '#4E3A24',
    camel: '#9A7752', 'camel-dark': '#7A5B39', 'camel-deep': '#634A2E', 'camel-soft': '#EFECE5',
    surface: '#FFFFFF', 'surface-subtle': '#FAF9F6', line: '#E8E4DA', 'line-subtle': '#F0EDE5', wash: '#EFECE5',
    oxblood: '#7A5B39', 'oxblood-light': '#9A7752', 'oxblood-muted': '#8A6A47', 'oxblood-soft': '#EFECE5' },
};
assert.deepEqual(block(':root'), FROZEN.e);
assert.deepEqual(block(':root[data-theme="f"]'), FROZEN.f);
console.log('theme colour blocks: E and F palettes unchanged');
