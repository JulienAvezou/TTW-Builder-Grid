import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      animation: {
        "tile-pop": "tile-pop 520ms cubic-bezier(.2,.8,.2,1) both",
        "legendary-shine": "legendary-shine 2.8s linear infinite",
        "slow-pan": "slow-pan 18s linear infinite",
      },
      boxShadow: {
        "pixel-glow": "0 0 0 1px rgba(255,255,255,.2), 0 0 30px rgba(43, 255, 136, .28)",
        "legendary": "0 0 0 1px rgba(255,255,255,.45), 0 0 18px rgba(255,214,10,.7), 0 0 48px rgba(255,80,220,.45)",
      },
      keyframes: {
        "tile-pop": {
          "0%": { opacity: "0", transform: "scale(.72) rotate(-2deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(0deg)" },
        },
        "legendary-shine": {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        "slow-pan": {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "96px 96px" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
