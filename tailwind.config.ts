import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#11110F',
          soft: '#1A1916',
          mute: '#292721',
        },
        paper: {
          DEFAULT: '#F2EFE8',
          light: '#F8F6F1',
          dark: '#E8E2D6',
        },
        gold: {
          DEFAULT: '#C5A368',
          light: '#E2C896',
          deep: '#795923',
          dim: '#9D8660',
        },
        ash: {
          DEFAULT: '#5B574F',
          light: '#66625A',
          dark: '#48453F',
        },
        danger: '#8E3C30',
      },
      fontFamily: {
        sans: [
          'Manrope',
          'PingFang SC',
          'Hiragino Sans GB',
          'Microsoft YaHei',
          'Noto Sans SC',
          'Noto Sans CJK SC',
          'sans-serif',
        ],
        serif: [
          'Cormorant Garamond',
          'Songti SC',
          'STSong',
          'SimSun',
          'Noto Serif SC',
          'Noto Serif CJK SC',
          'serif',
        ],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        soft: '0 24px 80px rgba(17, 17, 15, 0.08)',
        lift: '0 28px 70px rgba(0, 0, 0, 0.34)',
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
} satisfies Config;
