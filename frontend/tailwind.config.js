/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#15D8B3',
          dark: '#0FB89A',
          light: '#E8FBF7',
          100: '#D2F7EF',
        },
        ink: '#171717',
        muted: '#6B7280',
        surface: '#F7FAF9',
        line: '#E5E7EB',
        success: '#16A34A',
        danger: '#DC2626',
        warning: '#D97706',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 24px rgba(17, 24, 39, 0.06)',
        lift: '0 16px 40px rgba(17, 24, 39, 0.10)',
      },
      borderRadius: {
        card: '14px',
      },
      maxWidth: {
        page: '1240px',
      },
    },
  },
  plugins: [],
};
