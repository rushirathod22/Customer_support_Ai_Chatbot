/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Poppins", "ui-sans-serif", "system-ui"]
      },
      colors: {
        solar: {
          green: "#22C55E",
          dark: "#0F172A",
          card: "#111827",
          light: "#F8FAFC",
          blue: "#2563EB",
          muted: "#94A3B8",
          border: "#1E293B"
        }
      },
      boxShadow: {
        glow: "0 0 40px rgba(34,197,94,0.28)",
        panel: "0 22px 80px rgba(2, 6, 23, 0.28)"
      }
    }
  },
  plugins: []
};
