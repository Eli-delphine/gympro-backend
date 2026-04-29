/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
        },
        secondary: {
          50: '#ECFDF5',
          100: '#A7F3D0',
          500: '#10B981',
          600: '#059669',
        },
        dark: {
          50: '#F8FAFC',
          100: '#E2E8F0',
          200: '#94A3B8',
          400: '#64748B',
          800: '#1E293B',
          900: '#0F172A',
        }
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 12px rgba(0,0,0,0.06)',
        blue: '0 4px 12px rgba(37,99,235,0.4)',
      }
    },
  },
  plugins: [],
}