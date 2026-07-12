/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // ToolsForce token system — technical / utility identity
        ink: '#14181C',
        surface: '#FFFFFF',
        base: '#F5F6F4',
        line: '#E4E7E4',
        accent: {
          DEFAULT: '#3448FF', // electric indigo — primary action
          dark: '#2536CC',
          light: '#EEF0FF',
        },
        signal: '#F5A623', // amber — highlights, code chips
        success: '#1E9E6B',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '14px',
      },
    },
  },
  plugins: [],
};
