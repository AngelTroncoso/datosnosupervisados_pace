/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        'neon-cyan': '#00FFFF',
        'neon-green': '#39FF14',
        'electric-blue': '#0080FF',
        'dark-bg': '#0A0F1E',
        'dark-card': '#0F172A',
        medical: {
          primary: '#0EA5E9',
          'primary-dark': '#0284C7',
          secondary: '#1E3A5F',
          accent: '#38BDF8',
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          bg: '#0A0F1E',
          card: '#0F172A',
          border: '#1E3A5F',
        },
      },
      fontFamily: {
        orbitron: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'neon-cyan': '0 0 10px #0EA5E9, 0 0 20px #0EA5E940',
        'neon-cyan-lg': '0 0 15px #0EA5E9, 0 0 30px #0EA5E960, 0 0 60px #0EA5E920',
        'card': '0 4px 16px rgba(0,0,0,0.5), 0 1px 4px rgba(14,165,233,0.05)',
        'card-hover': '0 8px 32px rgba(14,165,233,0.15), 0 2px 8px rgba(0,0,0,0.6)',
      },
      animation: {
        'check-pop': 'checkPop 0.4s cubic-bezier(0.68,-0.55,0.27,1.55) forwards',
        'slide-up': 'slideUp 0.4s ease-out both',
      },
    },
  },
  plugins: [],
};
