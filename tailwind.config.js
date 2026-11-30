export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        label: ['10px', { lineHeight: '1.4', letterSpacing: '0.12em' }],
        meta: ['11px', { lineHeight: '1.5', letterSpacing: '0.02em' }],
        body: ['13px', { lineHeight: '1.6', letterSpacing: '0' }],
        data: ['14px', { lineHeight: '1.45', letterSpacing: '0' }],
        title: ['15px', { lineHeight: '1.3', letterSpacing: '-0.01em' }],
        subhead: ['18px', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
        headline: ['22px', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        display: ['34px', { lineHeight: '1', letterSpacing: '-0.03em' }],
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