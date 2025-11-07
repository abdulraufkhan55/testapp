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
          DEFAULT: '#10b981', // green-500
          hover: '#059669', // green-600
        },
        secondary: '#6b7280', // gray-500
      },
      borderRadius: {
        'container': '0.75rem',
      },
    },
  },
  plugins: [],
}
