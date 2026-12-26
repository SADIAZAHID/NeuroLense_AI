/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8F7FC',
        surface: '#FFFFFF',
        surfaceSoft: '#F1EEFA',
        borderSoft: '#E5E0F3',
        lilac: {
          DEFAULT: '#7C3AED',
          light: '#A78BFA',
          dark: '#6D28D9',
          box: '#8B5CF6',
        },
        periwinkle: '#818CF8',
        blush: '#F472B6',
        mint: '#34D399',
        ink: '#1E1B4B',
        inkMuted: '#64748B',
        statusSuccess: {
          DEFAULT: '#10B981',
          text: '#047857',
          bg: '#ECFDF5',
        },
        statusWarning: {
          DEFAULT: '#D97706',
          text: '#B45309',
          bg: '#FFFBEB',
        },
        statusDanger: {
          DEFAULT: '#E11D48',
          text: '#BE123C',
          bg: '#FFF1F2',
        },
        bbox: {
          lilac: '#8B5CF6',
          sky: '#0EA5E9',
          coral: '#FB7185',
          mint: '#10B981',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px rgba(124, 58, 237, 0.06)',
        cardHover: '0 12px 34px rgba(124, 58, 237, 0.12)',
        lilacGlow: '0 8px 24px rgba(124, 58, 237, 0.22)',
      },
    },
  },
  plugins: [],
}
