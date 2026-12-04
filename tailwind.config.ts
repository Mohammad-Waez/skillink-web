import type { Config } from 'tailwindcss';

const channel = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', 'system-ui', 'Tahoma', 'sans-serif'],
      },
      colors: {
        // Semantic tokens: values switch between light and dark in index.css.
        bg: channel('bg'),
        surface: channel('surface'),
        'surface-2': channel('surface-2'),
        ink: channel('ink'),
        'ink-strong': channel('ink-strong'),
        muted: channel('muted'),
        line: channel('line'),
        primary: channel('primary'),
        'primary-hover': channel('primary-hover'),
        'primary-fg': channel('primary-fg'),
        'primary-soft': channel('primary-soft'),
        accent: channel('accent'),
        'accent-fg': channel('accent-fg'),
        success: channel('success'),
        'success-solid': channel('success-solid'),
        'success-soft': channel('success-soft'),
        danger: channel('danger'),
        'danger-solid': channel('danger-solid'),
        'danger-soft': channel('danger-soft'),
        warning: channel('warning'),
        'warning-soft': channel('warning-soft'),
        // Brand palette taken from the logo (navy, sky, gold).
        navy: {
          50: '#F0F5FF',
          100: '#DEE8FD',
          200: '#BED0F4',
          300: '#8CA8E4',
          400: '#5478C8',
          500: '#284EA0',
          600: '#14388A',
          700: '#0C2E7C',
          800: '#0A2462',
          900: '#081C4A',
        },
        lagoon: {
          50: '#EEF8FF',
          100: '#D6EEFF',
          200: '#B0DEFF',
          300: '#7DC6FF',
          400: '#56B0FA',
          500: '#3096F0',
        },
        sun: {
          50: '#FFF9E6',
          100: '#FFF0BE',
          200: '#FFE28C',
          300: '#FFD454',
          400: '#FDC428',
          500: '#EBAA0A',
          600: '#9A6400',
        },
      },
      borderRadius: {
        DEFAULT: '10px',
        lg: '14px',
        xl: '20px',
        '2xl': '28px',
      },
      boxShadow: {
        card: '0 1px 2px rgb(12 46 124 / 0.06), 0 10px 28px -14px rgb(12 46 124 / 0.22)',
        pop: '0 4px 12px rgb(12 46 124 / 0.12), 0 24px 48px -16px rgb(12 46 124 / 0.35)',
      },
      keyframes: {
        'rise-in': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'token-in': {
          '0%': { opacity: '0', transform: 'scale(0.4)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'drawer-in': {
          '0%': { transform: 'translateX(var(--drawer-from))' },
          '100%': { transform: 'translateX(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'rise-in': 'rise-in 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        'token-in': 'token-in 0.5s cubic-bezier(0.3, 1.4, 0.5, 1) both',
        'toast-in': 'toast-in 0.25s ease-out both',
        'drawer-in': 'drawer-in 0.25s ease-out both',
        'fade-in': 'fade-in 0.2s ease-out both',
      },
    },
  },
  plugins: [],
} satisfies Config;
