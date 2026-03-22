/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rosa: {
          50: "#f9f0f2",
          100: "#f0d9de",
          200: "#e0b3bc",
          300: "#BEAAAC",
          400: "#9e7a80",
          500: "#681D2C",
          600: "#5a1826",
          700: "#4B3237",
          800: "#3a2029",
          900: "#2a1520",
        },
        amarelo: {
          50: "#f5f0ef",
          100: "#e8dedd",
          200: "#D5CECB",
          300: "#c4b8b5",
          400: "#a89290",
          500: "#7B5F5F",
          600: "#6a4f4f",
          700: "#5a3f3f",
          800: "#4a3030",
          900: "#3a2020",
        },
        roxo: {
          50: "#eef3f7",
          100: "#d5e3ed",
          200: "#B2C9DA",
          300: "#8fb0c8",
          400: "#6c97b5",
          500: "#4a7ea3",
          600: "#3d6a8a",
          700: "#305671",
          800: "#234258",
          900: "#162e3f",
        },
      },
      fontFamily: {
        display: ["Pacifico", "sans-serif"],
        body: ["Nunito", "sans-serif"],
      },
      keyframes: {
        bounce_sweet: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(5deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulse_pink: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(104, 29, 44, 0.4)" },
          "70%": { boxShadow: "0 0 0 10px rgba(104, 29, 44, 0)" },
        },
      },
      animation: {
        bounce_sweet: "bounce_sweet 2s ease-in-out infinite",
        float: "float 3s ease-in-out infinite",
        pulse_pink: "pulse_pink 2s infinite",
      },
    },
  },
  plugins: [],
};