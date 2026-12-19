/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Figtree', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f1f0ff', 100: '#e4e2ff', 200: '#cbc7ff', 300: '#aaa2ff', 400: '#877aff',
          500: '#6a58f5', 600: '#5640e6', 700: '#4631c4', 800: '#382a9c', 900: '#2c237a',
        },
        frost: '#f3f6fa',
        night: { DEFAULT: '#0c111d', 800: '#121a2b', 700: '#1a2438' },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 23, 42, 0.05), 0 12px 32px -12px rgba(15, 23, 42, 0.14)',
        lift: '0 2px 4px rgba(15, 23, 42, 0.06), 0 20px 40px -16px rgba(70, 49, 196, 0.28)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        drift: {
          '0%, 100%': { transform: 'translate3d(0,0,0) rotate(0deg)' },
          '50%': { transform: 'translate3d(14px,-18px,0) rotate(6deg)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
        drift: 'drift 14s ease-in-out infinite',
        shake: 'shake 0.4s ease-in-out',
      },
    },
  },
  plugins: [],
};
