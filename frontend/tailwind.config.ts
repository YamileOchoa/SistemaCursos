import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0A1931",       // navy oscuro — texto principal, fondos oscuros
        deep: "#1A3D63",      // azul profundo — headers, botones primarios
        steel: "#4A7FA7",     // azul medio — acentos, hover, links
        mist: "#B3CFE5",      // azul claro — fondos secundarios, badges
        cloud: "#F6FAFD",     // blanco casi puro — fondo de página
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgba(10, 25, 49, 0.15)",
        card: "0 2px 12px -2px rgba(10, 25, 49, 0.10)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
