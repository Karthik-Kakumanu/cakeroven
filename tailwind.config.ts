import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cafe: {
          50: "#FAF7F2",  // Warm Ivory / Cream
          100: "#F5EFE6", // Light Cream
          200: "#E8DCB8", // Warm Sand
          300: "#D4C29A", // Latte
          400: "#B89B6C", // Caramel
          500: "#9A7B4F", // Rich Caramel Amber
          600: "#7A5E38", // Roast
          700: "#5C4326", // Deep Mocha
          800: "#3D2A17", // Espresso Brown
          900: "#24180D", // Dark Espresso Charcoal
          950: "#150E07", // Darkest Roast
        },
        caramel: {
          light: "#FEEBC8",
          DEFAULT: "#DD6B20",
          warm: "#C05621",
          gold: "#D69E2E",
        },
        ivory: {
          light: "#FFFDF9",
          DEFAULT: "#FAF7F2",
          dark: "#F4ECE1",
        },
        espresso: {
          light: "#4A3525",
          DEFAULT: "#2B1D14",
          dark: "#1A1009",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'subtle': '0 2px 8px -1px rgba(43, 29, 20, 0.06), 0 1px 3px -1px rgba(43, 29, 20, 0.04)',
        'warm': '0 8px 30px -4px rgba(43, 29, 20, 0.12), 0 4px 12px -2px rgba(43, 29, 20, 0.06)',
        'caramel': '0 10px 25px -5px rgba(221, 107, 32, 0.35)',
        'floating': '0 20px 40px -10px rgba(43, 29, 20, 0.2)',
      },
    },
  },
  plugins: [],
};
export default config;
