/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#891d1d', // old money crimson red
        secondary: '#10b981',
        danger: '#ef4444',
        blue: {
          50: '#fdf4f4',
          100: '#fbe9e9',
          200: '#f6caca',
          300: '#efa2a2',
          400: '#e46c6c',
          500: '#d73e3e',
          600: '#c52828', // vermillion/crimson
          700: '#a51f1f',
          800: '#891d1d', // old money red
          900: '#721e1e',
          950: '#3d0a0a',
        },
        indigo: {
          50: '#fffbf0',
          100: '#fff4d6',
          200: '#ffe4a3',
          300: '#ffd066',
          400: '#ffb933',
          500: '#faa314',
          600: '#db8204',
          700: '#b66406',
          800: '#914e0b',
          900: '#77400d',
          950: '#432004',
        }
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
  ],
}
