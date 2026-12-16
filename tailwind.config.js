/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#C62828',
          redDark: '#A31D1D',
          redLight: '#FEE2E2',
          navy: '#172B4D',
          navyLight: '#253858',
          bg: '#F8FAFC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(23, 43, 77, 0.06), 0 2px 6px -1px rgba(23, 43, 77, 0.04)',
        soft: '0 10px 30px -5px rgba(23, 43, 77, 0.08)',
      },
    },
  },
  plugins: [],
};
