/** @type {import('tailwindcss').Config} */
const plugin = require('tailwindcss/plugin');
const c = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      // Every colour except the 3D viewer band is a CSS variable whose value
      // depends on <html data-theme> (weekly rotation, src/lib/theme.mjs).
      // Values and contrast notes: src/styles/global.css, top of file.
      colors: {
        paper: c('paper'),
        ink: {
          DEFAULT: c('ink'),
          soft: c('ink-soft'),
          faint: c('ink-faint'),
        },
        // Cyan in theme E, camel in theme F.
        lab: {
          50: c('lab-50'),
          100: c('lab-100'),
          600: c('lab-600'),
          700: c('lab-700'),
          800: c('lab-800'),
          900: c('lab-900'),
        },
        // Used only by theme F markup and its component classes.
        camel: {
          DEFAULT: c('camel'),
          dark: c('camel-dark'),
          deep: c('camel-deep'),
          soft: c('camel-soft'),
        },
        surface: {
          DEFAULT: c('surface'),
          subtle: c('surface-subtle'),
        },
        // The one dark "projection room" band (3D viewer), same in both themes
        deep: {
          DEFAULT: '#0B1220',
          soft: '#111A2E',
          line: '#1E2A44',
        },
        line: {
          DEFAULT: c('line'),
          subtle: c('line-subtle'),
        },
        // Oxblood in theme E, dark camel in theme F.
        oxblood: {
          DEFAULT: c('oxblood'),
          light: c('oxblood-light'),
          muted: c('oxblood-muted'),
          soft: c('oxblood-soft'),
        },
      },
      // No shadow in theme E (the variables resolve to a transparent shadow).
      boxShadow: {
        soft: 'var(--shadow-soft)',
        lift: 'var(--shadow-lift)',
      },
      // Tailwind's own sizes in themes E and F; theme B raises the two small
      // ones for readability.
      fontSize: {
        xs: ['var(--text-xs)', { lineHeight: 'var(--leading-xs)' }],
        sm: ['var(--text-sm)', { lineHeight: 'var(--leading-sm)' }],
      },
      fontFamily: {
        // Display resolves per glyph: MaruBuri's @font-face (global.css) is
        // limited to Hangul unicode-ranges, so Hangul lands on MaruBuri while
        // Latin skips straight to Newsreader / Hahmlet.
        // Theme B sets headings in the sans face instead.
        display: ['var(--font-display)'],
        serif: ['Newsreader', 'MaruBuri', 'Hahmlet', 'Georgia', 'serif'],
        // Theme F puts Plus Jakarta Sans first for Latin; Hangul falls through
        // to Pretendard in both themes.
        sans: ['var(--font-sans)'],
        mono: ['IBM Plex Mono', 'Pretendard Variable', 'Pretendard', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('tailwindcss-animate'),
    // `tb:` applies a utility only in theme B (SNU blue).
    plugin(({ addVariant }) => addVariant('tb', '[data-theme="b"] &')),
  ],
};
