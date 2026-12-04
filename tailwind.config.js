/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#f3efe6',
        muted: '#9da7a2',
        line: '#35413c',
        paper: '#0d1210',
        panel: '#141b18',
        elevated: '#1b2420',
        accent: '#f47a5c',
        teal: '#68d6bd',
      },
      fontFamily: {
        sans: ['"Nunito Sans Variable"', 'sans-serif'],
        display: ['"Nunito Sans Variable"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
