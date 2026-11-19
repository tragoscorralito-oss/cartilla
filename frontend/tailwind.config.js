/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        corralito: {
          bg: '#08080c',
          card: '#111118',
          cardBorder: '#232330',
          lilac: '#A855F7',
          lilacHover: '#9333EA',
          lilacLight: '#C084FC',
          lilacGlow: 'rgba(168, 85, 247, 0.25)',
          muted: '#8e8ea0',
          darkSurface: '#161622',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glow-lilac': '0 0 25px -5px rgba(168, 85, 247, 0.4)',
        'glow-lilac-lg': '0 0 45px -10px rgba(168, 85, 247, 0.5)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
