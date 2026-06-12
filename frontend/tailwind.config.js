/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          50:  '#f5f4f0',
          100: '#e8e6df',
          200: '#cbc8bc',
          300: '#aaa79a',
          400: '#888580',
          500: '#6b6860',
          600: '#524f4a',
          700: '#3a3832',
          800: '#2a2824',
          900: '#1a1916',
        },
        brand: {
          50:  '#eef4ff',
          100: '#d9e8ff',
          300: '#93bbfd',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          900: '#1e3a8a',
        },
        accent: {
          50:  '#fff7ed',
          300: '#fdba74',
          500: '#f97316',
          700: '#c2410c',
        },
        success: '#16a34a',
        danger:  '#dc2626',
        warn:    '#d97706',
      },
    },
  },
  plugins: [],
}