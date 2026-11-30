/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        studio: {
          paper: '#F4F5F7',
          ink: '#14181F',
          navy: '#1E3A5F',
          brass: '#9A5B2F',
        },
      },
    },
  },
  plugins: [],
};
