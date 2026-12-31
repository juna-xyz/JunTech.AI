/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  // Taps on touch screens would otherwise leave hover styles stuck.
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--color-canvas)',
        surface: {
          DEFAULT: 'var(--color-surface)',
          elevated: 'var(--color-surface-elevated)',
          muted: 'var(--color-surface-muted)',
        },
        ink: {
          DEFAULT: 'var(--color-ink)',
          secondary: 'var(--color-ink-secondary)',
          muted: 'var(--color-ink-muted)',
          subtle: 'var(--color-ink-subtle)',
        },
        hairline: {
          DEFAULT: 'var(--color-hairline)',
          strong: 'var(--color-hairline-strong)',
        },
        brand: {
          DEFAULT: 'var(--color-brand)',
          hover: 'var(--color-brand-hover)',
          soft: 'var(--color-brand-soft)',
          border: 'var(--color-brand-border)',
          deep: 'var(--color-brand-deep)',
          highlight: 'var(--color-brand-highlight)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          soft: 'var(--color-accent-soft)',
          border: 'var(--color-accent-border)',
        },
        cta: {
          DEFAULT: 'var(--color-cta)',
          hover: 'var(--color-cta-hover)',
          ink: 'var(--color-cta-ink)',
        },
        'control-line': 'var(--color-control-line)',
        'danger-fill': 'var(--color-danger-fill)',
        risk: {
          high: {
            DEFAULT: 'var(--color-risk-high)',
            ink: 'var(--color-risk-high-ink)',
            soft: 'var(--color-risk-high-soft)',
            border: 'var(--color-risk-high-border)',
          },
          medium: {
            DEFAULT: 'var(--color-risk-medium)',
            ink: 'var(--color-risk-medium-ink)',
            soft: 'var(--color-risk-medium-soft)',
            border: 'var(--color-risk-medium-border)',
          },
          low: {
            DEFAULT: 'var(--color-risk-low)',
            ink: 'var(--color-risk-low-ink)',
            soft: 'var(--color-risk-low-soft)',
            border: 'var(--color-risk-low-border)',
          },
        },
        trigger: {
          crit: {
            bg: 'var(--color-trigger-crit-bg)',
            ink: 'var(--color-trigger-crit-ink)',
            border: 'var(--color-trigger-crit-border)',
          },
          warn: {
            bg: 'var(--color-trigger-warn-bg)',
            ink: 'var(--color-trigger-warn-ink)',
            border: 'var(--color-trigger-warn-border)',
          },
        },
      },
      borderRadius: {
        badge: 'var(--radius-badge)',
        control: 'var(--radius-control)',
        card: 'var(--radius-card)',
        modal: 'var(--radius-modal)',
      },
      fontFamily: {
        sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        // Not Hanken Grotesk second: it often arrives first, and headings would then change shape twice.
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        subtle: 'var(--shadow-subtle)',
        card: 'var(--shadow-card)',
        popover: 'var(--shadow-popover)',
      },
    },
  },
  plugins: [],
};
