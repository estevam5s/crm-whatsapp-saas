import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./contexts/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#7d2dae",
          hover: "#671b95",
          secondary: "#e6b8ff",
          tertiary: "#f5ebfc",
        },
        text: {
          primary: "#0a080f",
          secondary: "#4c4c4c",
          tertiary: "#737373",
        },
        surface: {
          bg: "#ffffff",
          secondary: "#fafafa",
        },
        "on-brand": "#ffffff",
        danger: { DEFAULT: "#dc0c0c", muted: "#ffe9e9" },
        success: { DEFAULT: "#187839", muted: "#e6f7ec" },
        warning: "#edb320",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        ui: ["var(--font-ui)", "system-ui", "sans-serif"],
      },
      maxWidth: { content: "1120px" },
    },
  },
  plugins: [],
}
export default config
