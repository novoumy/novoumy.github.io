import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // Built dynamically as `accent-${id}`, so the scanner can't see them.
  safelist: ['accent-media', 'accent-games', 'accent-music', 'accent-quotes', 'accent-specs', 'accent-software', 'accent-art'],
  theme: {
    extend: {
      colors: {
        'cool-white': 'rgb(var(--cool-white-rgb) / <alpha-value>)',
        lavender: 'rgb(var(--lavender-rgb) / <alpha-value>)',
        wine: 'rgb(var(--wine-rgb) / <alpha-value>)',
        rose: 'rgb(var(--rose-rgb) / <alpha-value>)',
        'pink-soft': '#D6C9F8',
        // Unified plum theme (#624494 primary, #47252C maroon accent). Values live in src/index.css :root.
        surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
        'surface-2': 'rgb(var(--surface-2-rgb) / <alpha-value>)',
        'surface-3': 'rgb(var(--surface-3-rgb) / <alpha-value>)',
        edge: 'rgb(var(--edge-rgb) / <alpha-value>)',
        line: 'rgb(var(--line-rgb) / <alpha-value>)',
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
        'ink-dim': 'rgb(var(--ink-dim-rgb) / <alpha-value>)',
        primary: 'rgb(var(--primary-rgb) / <alpha-value>)',
        'primary-hi': 'rgb(var(--primary-hi-rgb) / <alpha-value>)',
        'primary-soft': 'rgb(var(--primary-soft-rgb) / <alpha-value>)',
        maroon: 'rgb(var(--maroon-rgb) / <alpha-value>)',
        'maroon-hi': 'rgb(var(--maroon-hi-rgb) / <alpha-value>)',
        // Retro-folder tokens are runtime variables so /theme recolors every component.
        'r-bg': 'rgb(var(--r-bg-rgb) / <alpha-value>)',
        'r-panel': 'rgb(var(--r-panel-rgb) / <alpha-value>)',
        'r-raised': 'rgb(var(--r-raised-rgb) / <alpha-value>)',
        'r-line': 'rgb(var(--r-line-rgb) / <alpha-value>)',
        'r-text': 'rgb(var(--r-text-rgb) / <alpha-value>)',
        'r-dim': 'rgb(var(--r-dim-rgb) / <alpha-value>)',
        // Per-library accent (shared across the folder views).
        accent: 'rgb(var(--r-accent-rgb) / <alpha-value>)',
        'accent-dim': 'rgb(var(--r-accent-dim-rgb) / <alpha-value>)',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        body: ['VT323', 'monospace'],
      },
    },
  },
  plugins: [
    // The site has exactly two layouts (see src/lib/useStageScale.ts). These variants target them directly:
    //   landscape:grid-cols-4  ->  only in the horizontal 4:3 stage
    //   portrait:grid-cols-2   ->  only in the vertical 3:4 stage
    // `html[data-stage]` is kept in sync by useStage(), so folder windows never depend on the real window size.
    plugin(({ addVariant }) => {
      addVariant('landscape', "html[data-stage='landscape'] &");
      addVariant('portrait', "html[data-stage='portrait'] &");
      // Phones only (on top of portrait). The extra attribute makes these win over portrait: rules.
      addVariant('phone', 'html[data-stage][data-phone] &');
    }),
  ],
};
