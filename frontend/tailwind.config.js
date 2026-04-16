/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#FFD60A", // Yellow
        dark: "#0B0C10", // Black background
        accent: "#1C1F26",
      },
    },
  },
  plugins: [],
};
