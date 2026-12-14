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
      boxShadow: {
        'neon-cyan': '0 0 10px #00FFFF, 0 0 20px #00FFFF40',
        'neon-cyan-lg': '0 0 15px #00FFFF, 0 0 30px #00FFFF60, 0 0 60px #00FFFF20',
        'card': '0 4px 16px rgba(0,0,0,0.5), 0 1px 4px rgba(0,255,255,0.05)',
        'card-hover': '0 8px 32px rgba(0,255,255,0.15), 0 2px 8px rgba(0,0,0,0.6)',
      },
      animation: {
        'check-pop': 'checkPop 0.4s cubic-bezier(0.68,-0.55,0.27,1.55) forwards',
        'slide-up': 'slideUp 0.4s ease-out both',
      },
    },
  },
  plugins: [],
};
