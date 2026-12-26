/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#EAE5F7',
        surface: '#FFFFFF',
        surfaceSoft: '#E1D7F6',
        borderSoft: '#C9BBE6',
        lilac: {
          DEFAULT: '#6D28D9',
          light: '#8B5CF6',
          dark: '#5B21B6',
          box: '#7C3AED',
        },
        periwinkle: '#4F46E5',
        blush: '#DB2777',
        mint: '#059669',
        ink: '#17123B',
        inkMuted: '#47406B',
        statusSuccess: {
          DEFAULT: '#059669',
          text: '#065F46',
          bg: '#D1FAE5',
        },
        statusWarning: {
          DEFAULT: '#D97706',
          text: '#92400E',
          bg: '#FEF3C7',
        },
        statusDanger: {
          DEFAULT: '#E11D48',
          text: '#9F1239',
          bg: '#FFE4E6',
        },
        bbox: {
          lilac: '#7C3AED',
          sky: '#0284C7',
          coral: '#E11D48',
          mint: '#059669',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 26px rgba(76, 29, 149, 0.10)',
        cardHover: '0 12px 32px rgba(76, 29, 149, 0.18)',
        lilacGlow: '0 8px 22px rgba(109, 40, 217, 0.28)',
      },
    },
  },
  plugins: [],
}
