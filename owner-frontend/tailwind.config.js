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
        darkBg: '#020617',
        accent: '#3b82f6',
        secondary: '#1e293b'
      }
    },
  },
  plugins: [],
}
