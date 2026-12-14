/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        'neon-cyan': '#00FFFF',
        'neon-green': '#39FF14',
        'electric-blue': '#0080FF',
        'dark-bg': '#0A0A0F',
        'dark-card': '#0F0F1A',
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
