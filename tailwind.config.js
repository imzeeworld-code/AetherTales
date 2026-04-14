/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // AetherTales brand palette
        aether: {
          bg: "#0A0A0F",
          surface: "#12121A",
          card: "#1A1A28",
          border: "#2A2A40",
          primary: "#7C3AED",      // Vivid violet
          secondary: "#06B6D4",    // Cyan
          accent: "#F59E0B",       // Amber/gold
          rose: "#F43F5E",
          text: "#F1F0FF",
          muted: "#8B8BA0",
          success: "#10B981",
          warning: "#F59E0B",
          error: "#EF4444",
        },
        glass: {
          light: "rgba(255,255,255,0.06)",
          medium: "rgba(255,255,255,0.10)",
          border: "rgba(255,255,255,0.12)",
        },
      },
      fontFamily: {
        serif: ["PlayfairDisplay_700Bold"],
        "serif-medium": ["PlayfairDisplay_400Regular"],
        sans: ["Inter_400Regular"],
        "sans-medium": ["Inter_500Medium"],
        "sans-bold": ["Inter_700Bold"],
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
        "4xl": "32px",
      },
    },
  },
  plugins: [],
};
