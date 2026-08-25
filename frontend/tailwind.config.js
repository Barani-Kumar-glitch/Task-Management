/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        darkbg: '#171f29',
        darkcard: '#202936',
        darkborder: '#2a3547',
        brandblue: '#1d82f5',
        brandgreen: '#2CB100',
        brandred: '#D30000',
        brandyellow: '#FCBD01',
      },
    },
  },
  plugins: [],
}
