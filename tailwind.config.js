/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        swiggy: {
          orange: '#FC8019',
          'orange-dark': '#E66E0C',
          green: '#1BA672',
          'green-dark': '#0D5C2E',
          'green-bright': '#16A34A',
          'green-soft': '#ECFDF3',
          ink: '#02060C',
          muted: '#686B78',
          line: '#E9E9EB',
          bg: '#F2F3F5',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'swiggy-card': '0 4px 16px rgba(2, 6, 12, 0.06)',
        'swiggy-sheet': '0 -8px 28px rgba(2, 6, 12, 0.10)',
        'phone-glow': '0 25px 60px -12px rgba(0, 0, 0, 0.75)',
      },
    },
  },
  plugins: [],
};
