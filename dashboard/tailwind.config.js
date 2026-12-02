/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // 行程管家 warm consumer world — keep in sync with the app theme
        ground: '#FBF3E9',
        sand: '#F3E6D6',
        'sand-deep': '#EADAC5',
        card: '#FFFFFF',
        line: '#E9DCCB',
        ink: '#2B241F',
        soft: '#6F625A',
        muted: '#8C7F76',
        act: { DEFAULT: '#D4401A', hover: '#BC3714', tint: '#FBE6DD' },
        danger: { DEFAULT: '#A13A26', tint: '#F8E1DC' },
      },
      fontFamily: {
        sans: ['Nunito', '"Noto Sans TC"', '"PingFang TC"', '"Microsoft JhengHei"', 'sans-serif'],
      },
      borderRadius: {
        card: '24px',
        ctl: '14px',
      },
      boxShadow: {
        lift: '0 1px 2px rgba(80,50,20,.05), 0 12px 32px -16px rgba(80,50,20,.18)',
      },
    },
  },
  plugins: [],
}
