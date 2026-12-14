/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          700: '#18233c',
          800: '#111a2e',
          900: '#0b1220',
          950: '#070d18',
        },
        gold: {
          300: '#f3d587',
          400: '#e3b34c',
          500: '#d19a2f',
          600: '#b07f1d',
        },
      },
      fontFamily: {
        sans: [
          '"Segoe UI"',
          'Tahoma',
          '"Noto Kufi Arabic"',
          '"Noto Naskh Arabic"',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
