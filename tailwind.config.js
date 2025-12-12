/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        inter: ['Inter', 'Poppins', 'sans-serif'],
      },
      colors: {
        fintech: {
          primary: '#2B6CB0',
          accent: '#63B3ED',
          softBg: '#EBF8FF',
          neutralBg: '#F9FBFD',
          surface: '#FFFFFF',
          textPrimary: '#1E1E1E',
          textSecondary: '#4A5568',
          border: '#E2E8F0',
          shadow: 'rgba(0, 0, 0, 0.05)',
          success: '#38A169',
          warning: '#D69E2E',
          error: '#E53E3E',
        },
      },
      boxShadow: {
        glass: '0 20px 55px rgba(28, 28, 28, 0.12)',
      },
    },
  },
  plugins: [],
}

