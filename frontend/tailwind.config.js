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
          DEFAULT: '#2D6A4F',
          50: '#E8F5F0',
          100: '#D1E9E1',
          200: '#A3D3C3',
          300: '#75BDA5',
          400: '#47A787',
          500: '#2D6A4F',
          600: '#245440',
          700: '#1B3A2F',
          800: '#12241F',
          900: '#091210',
        },
        accent: {
          DEFAULT: '#F4A261',
          50: '#FEF6ED',
          100: '#FDECDB',
          200: '#FBD9B7',
          300: '#F9C693',
          400: '#F7B36F',
          500: '#F4A261',
          600: '#E88C3D',
          700: '#C47631',
          800: '#A25F26',
          900: '#7F491C',
        },
        cream: '#F8F4ED',
        dark: '#1B3A2F',
      },
    },
  },
  plugins: [],
}