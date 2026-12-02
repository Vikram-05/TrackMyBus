/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#F0FDFA', 100: '#CCFBF1', 200: '#99F6E4',
          500: '#14B8A6', 600: '#0D9488', 700: '#0F766E',
        },
        surface: '#FFFFFF',
        bg: '#F8FAFC',
        border: '#E2E8F0',
        ink: '#0F172A',
        muted: '#64748B',
        success: '#16A34A',
        warning: '#D97706',
        danger: '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Satoshi', 'Inter', 'sans-serif'],
      },
      borderRadius: { card: '12px', input: '8px' },
      boxShadow: {
        soft: '0 1px 3px rgba(15,23,42,0.06)',
        card: '0 4px 16px rgba(15,23,42,0.08)',
      },
    },
  },
  plugins: [],
};