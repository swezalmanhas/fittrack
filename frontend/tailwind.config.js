/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#0a0a0b',
          raised: '#111113',
        },
        surface: {
          DEFAULT: '#18181b',
          hover: '#212124',
        },
        accent: {
          DEFAULT: '#c6ff00',
          hover: '#a3e600',
          dim: '#8fc700',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px 0 rgba(198, 255, 0, 0.25)',
        'glow-lg': '0 0 48px 0 rgba(198, 255, 0, 0.18)',
      },
    },
  },
  plugins: [],
};
