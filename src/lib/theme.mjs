// Weekly design rotation. The site has one content set and two looks:
//   "f"  Option F "Soft Luminary" (alabaster, camel, pill controls)
//   "e"  Option E editorial (warm paper, oxblood, cyan links)
// The look is picked at build time and written to <html data-theme>. The
// daily deploy (.github/workflows/deploy.yml, 00:00 KST) rebuilds the site,
// so the first build of each Monday in KST switches the look.
//
// Weeks are counted from a fixed Monday rather than by ISO week number: years
// with 53 ISO weeks would otherwise show the same look two weeks running.
//
// A third look is available but does not take part in the rotation:
//   "b"  SNU blue (white page, sky hero, sans type, one narrow column)
//
// SITE_THEME=e, f or b pins one look (local preview, CI, or a repository
// variable that pauses the rotation). An empty value means "rotate".

export const THEMES = ['f', 'e'];
export const PINNABLE = [...THEMES, 'b'];

// Monday 2026-12-07 00:00 KST (UTC+9, no daylight saving) = 2026-12-06 15:00 UTC.
export const EPOCH_UTC_MS = Date.UTC(2026, 11, 6, 15, 0, 0);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function themeForDate(date, themes = THEMES) {
  const weeks = Math.floor((date.getTime() - EPOCH_UTC_MS) / WEEK_MS);
  const n = themes.length;
  return themes[((weeks % n) + n) % n];
}

export function resolveTheme(env = process.env, now = new Date()) {
  const pinned = (env.SITE_THEME ?? '').trim().toLowerCase();
  if (pinned) {
    if (!PINNABLE.includes(pinned)) {
      throw new Error(`SITE_THEME must be one of ${PINNABLE.join(', ')} or empty; got "${env.SITE_THEME}"`);
    }
    return pinned;
  }
  return themeForDate(now);
}

export const SITE_THEME = resolveTheme();
