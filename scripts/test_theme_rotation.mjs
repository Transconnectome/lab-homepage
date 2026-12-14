// Checks the weekly design rotation in src/lib/theme.mjs.
import assert from 'node:assert/strict';
import { THEMES, PINNABLE, EPOCH_UTC_MS, themeForDate, resolveTheme } from '../src/lib/theme.mjs';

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

// B is pinned only; it never enters the weekly rotation by itself.
assert.equal(resolveTheme({ SITE_THEME: 'b' }, monday), 'b');
assert.deepEqual([...THEMES].sort(), ['e', 'f']);
assert.deepEqual([...PINNABLE].sort(), ['b', 'e', 'f']);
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

// Theme B: WCAG AA (4.5:1) for every text colour on every surface it sits on.
const b = block(':root[data-theme="b"]');
assert.deepEqual(Object.keys(b).sort(), Object.keys(FROZEN.e).sort(), 'theme B must define every colour token');
const luminance = (hex) => [1, 3, 5]
  .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (one, two) => {
  const [hi, lo] = [luminance(one), luminance(two)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
for (const text of ['ink', 'ink-soft', 'ink-faint', 'lab-600', 'lab-700', 'lab-800', 'lab-900', 'oxblood', 'oxblood-light', 'oxblood-muted']) {
  for (const surface of ['paper', 'surface', 'surface-subtle', 'wash']) {
    const ratio = contrast(b[text], b[surface]);
    assert.ok(ratio >= 4.5, `theme B ${text} on ${surface}: ${ratio.toFixed(2)}:1`);
  }
}
for (const fill of ['lab-700', 'lab-900', 'oxblood']) {
  assert.ok(contrast('#FFFFFF', b[fill]) >= 4.5, `white on ${fill}`);
}
console.log('theme B: all text pairs at least 4.5:1');
