export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
      },
      fontSize: {
        label: ['12px', { lineHeight: '1.45', letterSpacing: '0.04em' }],
        meta: ['13px', { lineHeight: '1.55', letterSpacing: '0.01em' }],
        body: ['14px', { lineHeight: '1.65', letterSpacing: '0' }],
        data: ['15px', { lineHeight: '1.5', letterSpacing: '0' }],
        title: ['16px', { lineHeight: '1.35', letterSpacing: '-0.01em' }],
        subhead: ['19px', { lineHeight: '1.3', letterSpacing: '-0.01em' }],
        headline: ['24px', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
        display: ['38px', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
      },
      colors: {
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        panel: 'rgb(var(--c-panel) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        accent: 'rgb(var(--c-accent) / <alpha-value>)',
        ok: 'rgb(var(--c-ok) / <alpha-value>)',
        warn: 'rgb(var(--c-warn) / <alpha-value>)',
        danger: 'rgb(var(--c-danger) / <alpha-value>)',
      },
      maxWidth: {
        shell: '1320px',
      },
      borderColor: {
        DEFAULT: 'rgb(var(--c-line) / <alpha-value>)',
      },
    },
  },
  plugins: [],
};