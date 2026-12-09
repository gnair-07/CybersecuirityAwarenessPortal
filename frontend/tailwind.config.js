/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#13033B',
          navyDark: '#0B0224',
          navySoft: '#2A1A57',
        },
        surface: {
          base: '#F8FAFC',
          card: '#FFFFFF',
          muted: '#EEF2F7',
        },
        safe: {
          DEFAULT: '#059669',
          soft: '#ECFDF5',
        },
        threat: {
          DEFAULT: '#6D132A',
          soft: '#FDF2F4',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.04)',
      },
    },
  },
  plugins: [],
};
