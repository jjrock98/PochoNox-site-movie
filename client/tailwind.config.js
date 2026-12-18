/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#050b1f', 900: '#0a1330', 800: '#111c3f' },
        brand: { 500: '#0b55c4', 600: '#0a47a3' },
      },
    },
  },
  plugins: [],
};