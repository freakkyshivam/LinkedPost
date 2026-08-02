/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        bg: {
          base: '#080c12',
          surface: '#0d1117',
          elevated: '#111827',
          overlay: '#161f2e',
        },
        border: {
          subtle: '#1e2d3d',
          default: '#243447',
          strong: '#2d4159',
        },
        accent: {
          blue: '#2563eb',
          'blue-bright': '#3b82f6',
          cyan: '#06b6d4',
          emerald: '#10b981',
          amber: '#f59e0b',
          red: '#ef4444',
        },
        text: {
          primary: '#f0f4f8',
          secondary: '#94a3b8',
          muted: '#4b6480',
          dim: '#2d4159',
        },
      },
      backgroundImage: {
        'grid-pattern': "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M40 0H0v40' stroke='%231e2d3d' stroke-width='0.5'/%3E%3C/svg%3E\")",
        'glow-blue': 'radial-gradient(ellipse at center, rgba(37,99,235,0.15) 0%, transparent 70%)',
        'glow-cyan': 'radial-gradient(ellipse at center, rgba(6,182,212,0.1) 0%, transparent 70%)',
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(37,99,235,0.2)',
        'glow-md': '0 0 20px rgba(37,99,235,0.25)',
        'card': '0 1px 0 rgba(255,255,255,0.03), inset 0 1px 0 rgba(255,255,255,0.03)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
