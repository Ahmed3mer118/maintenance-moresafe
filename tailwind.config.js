/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#2e9e5b',
          600: '#228b4a',
          700: '#166534',
          800: '#14532d',
          900: '#052e16',
        },
        navy: '#1f3a5f',
        muted: '#6b7a8d',
        status: {
          new: '#475569',
          assigned: '#6B7280',
          accepted: '#2563eb',
          in_progress: '#d99409',
          waiting_materials: '#ea580c',
          under_review: '#9333ea',
          approved: '#2e9e5b',
          closed: '#166534',
          rejected: '#d9534f',
          needs_rework: '#d9534f',
          cancelled: '#6B7280',
        },
      },
      fontFamily: {
        sans: ['Cairo', 'system-ui', 'sans-serif'],
        cairo: ['Cairo', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px rgba(31, 58, 95, 0.07)',
        'stat-card': '0 6px 24px rgba(31, 58, 95, 0.06)',
        elevated: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'btn-primary': '0 4px 14px rgba(46, 158, 91, 0.35)',
        'nav-active': '0 4px 14px rgba(46, 158, 91, 0.45)',
      },
    },
  },
  plugins: [],
};
