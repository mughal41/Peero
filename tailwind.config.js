/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#4edea3",
        background: "#0c1324",
        surface: "#0c1324",

        secondary: "#b9c7df",
        tertiary: "#c4c7c9",

        "primary-container": "#10b981",
        "secondary-container": "#3c4a5e",
        "tertiary-container": "#a0a3a5",

        "surface-container": "#191f31",
        "surface-container-low": "#151b2d",
        "surface-container-high": "#23293c",
        "surface-container-lowest": "#070d1f",
        "surface-container-highest": "#2e3447",
        "surface-bright": "#33394c",
        "surface-variant": "#2e3447",

        "on-primary": "#003824",
        "on-surface": "#dce1fb",
        "on-surface-variant": "#bbcabf",
        "on-background": "#dce1fb",

        outline: "#86948a",
        "outline-variant": "#3c4a42",

        error: "#ffb4ab",
        "error-container": "#93000a",
      },

      borderRadius: {
        DEFAULT: "4px",
        lg: "8px",
        xl: "24px",
        full: "9999px",
      },

      fontFamily: {
        headline: ["Inter"],
        body: ["Inter"],
        label: ["Inter"],
      },
    },
  },
  plugins: [],
};