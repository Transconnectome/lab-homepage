/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // Option F "Soft Luminary": cashmere alabaster ground, espresso ink,
        // one warm camel accent. Token names (paper/ink/lab/oxblood/line) are
        // kept as aliases so every existing page picks up the new palette.
        paper: '#F7F5F0',
        ink: {
          DEFAULT: '#1D1C1A',
          soft: '#524E48',
          // F's mock used #858076 (3.6:1 on paper, fails AA). #5E5A53 keeps the
          // warm grey but measures 6.3:1, safe for 12-13px Korean metadata.
          faint: '#5E5A53',
        },
        // Former cyan accent, now the camel scale. 700 and darker pass AA for
        // text on paper and on white (5.7:1 and up).
        lab: {
          50: '#F7F1E9',
          100: '#EFE4D4',
          600: '#9A7752',
          700: '#7A5B39',
          800: '#634A2E',
          900: '#4E3A24',
        },
        camel: {
          DEFAULT: '#9A7752',
          dark: '#7A5B39',
          deep: '#634A2E',
          soft: '#EFECE5',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          subtle: '#FAF9F6',
        },
        // The one dark "projection room" band (3D viewer)
        deep: {
          DEFAULT: '#0B1220',
          soft: '#111A2E',
          line: '#1E2A44',
        },
        line: {
          DEFAULT: '#E8E4DA',
          subtle: '#F0EDE5',
        },
        // Legacy Option E accent name, re-pointed to the camel scale.
        // DEFAULT is the text-safe dark camel (5.7:1 on paper).
        oxblood: {
          DEFAULT: '#7A5B39',
          light: '#9A7752',
          muted: '#8A6A47',
          soft: '#EFECE5',
        },
      },
      boxShadow: {
        soft: '0 4px 16px -2px rgba(29, 28, 26, 0.03), 0 16px 40px -4px rgba(29, 28, 26, 0.05)',
        lift: '0 8px 24px -2px rgba(29, 28, 26, 0.04), 0 24px 60px -4px rgba(154, 119, 82, 0.12)',
      },
      fontFamily: {
        // Display resolves per glyph: MaruBuri's @font-face (global.css) is
        // limited to Hangul unicode-ranges, so Hangul lands on MaruBuri while
        // Latin skips straight to Newsreader / Hahmlet.
        display: ['MaruBuri', 'Newsreader', 'Hahmlet', 'Noto Serif KR', 'Georgia', 'serif'],
        serif: ['Newsreader', 'MaruBuri', 'Hahmlet', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Pretendard Variable', 'Pretendard', 'Noto Sans KR', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Pretendard Variable', 'Pretendard', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [require('@tailwindcss/typography'), require('tailwindcss-animate')],
};
