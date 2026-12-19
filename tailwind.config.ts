/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        pearl: '#FFFFFF',
        ivory: '#FFF9F5',
        blush: '#FCE4EC',
        baby: '#F8BBD0',
        rose: '#E8799B',
        raspberry: '#D61F5B',
        plum: '#45142D',
        champagne: '#D4AF7A',
        sage: '#8FA06D',
      },
      fontFamily: {
        condensed: ['var(--font-barlow-condensed)', 'Barlow Condensed', 'sans-serif'],
        script: ['var(--font-pinyon-script)', 'Pinyon Script', 'cursive'],
        serif: ['var(--font-cormorant)', 'Cormorant Garamond', 'serif'],
        sans: ['var(--font-inter)', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
