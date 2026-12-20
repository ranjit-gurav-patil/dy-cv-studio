/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#111827',
        indigoBrand: '#6558F5',
        violetElectric: '#9875FF',
        lavenderSoft: '#F0EDFF',
        slateMuted: '#64748B',
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(101, 88, 245, 0.35)',
        'glow-violet': '0 0 60px -12px rgba(152, 117, 255, 0.45)',
        paper: '0 20px 60px -15px rgba(17, 24, 39, 0.18), 0 4px 16px -4px rgba(17, 24, 39, 0.08)',
        card: '0 4px 24px -4px rgba(17, 24, 39, 0.06), 0 1px 3px rgba(17, 24, 39, 0.04)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #6558F5 0%, #9875FF 100%)',
        'midnight-gradient': 'linear-gradient(145deg, #0B0F1A 0%, #111827 50%, #1E1B4B 100%)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 4s ease-in-out infinite',
        shimmer: 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.9' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
