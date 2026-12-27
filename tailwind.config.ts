import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#251B52',
          soft: '#322566',
          mute: '#44347F',
        },
        paper: {
          DEFAULT: '#FFF7FD',
          light: '#FFFFFF',
          dark: '#FFE7F5',
        },
        gold: {
          DEFAULT: '#FF5CA8',
          light: '#FFB7DC',
          deep: '#C72C7B',
          dim: '#F18DBE',
        },
        ash: {
          DEFAULT: '#6C6190',
          light: '#8E84AF',
          dark: '#4D446C',
        },
        danger: '#D93468',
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
          'ZCOOL KuaiLe',
          'Cormorant Garamond',
          'YouYuan',
          'Yuanti SC',
          'Microsoft YaHei',
          'serif',
        ],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        soft: '0 24px 80px rgba(84, 47, 137, 0.14)',
        lift: '0 28px 70px rgba(37, 27, 82, 0.35)',
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
} satisfies Config;
