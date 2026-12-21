/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        tnGovNavy: {
          50: '#f0f5ff',
          100: '#e0ecff',
          500: '#1e40af',
          700: '#1e3a8a',
          800: '#172554',
          900: '#0f172a',
        },
        tnGovTeal: {
          500: '#0d9488',
          600: '#0f766e',
          700: '#115e59',
        },
        tnGold: {
          400: '#fbbf24',
          500: '#f59e0b',
        }
      },
      fontFamily: {
        tamil: ['"Noto Sans Tamil"', '"Mukta Malar"', 'system-ui', 'sans-serif'],
        sans: ['Inter', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
