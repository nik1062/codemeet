/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'signal-white': '#ffffff',
        'ink-black': '#202020',
        'onyx': '#090c1d',
        'carbon': '#2a2a2a',
        'slate-text': '#646464',
        'ash': '#838383',
        'fog': '#b3b3b3',
        'cloud': '#d4d4d4',
        'bone': '#e8e8e8',
        'mist': '#f8f9fa',
        'plaster': '#e9ebf0',
        'mercury': '#eeeeee',
        'brand-violet': '#6647f0',
        'signal-blue': '#0091ff',
        'mint': '#6ee7b7',
        'emerald-accent': '#00c07a',
        'teal-tag': '#16c0a4',
        'dark-fade': '#111111',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Sometype Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        'pill': '9999px',
        'card': '12px',
        'card-lg': '20px',
        'input': '9px',
      },
      boxShadow: {
        'subtle': 'rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.1) 0px 1px 2px -1px',
        'subtle-2': 'rgba(18, 43, 165, 0.04) 0px 1px 1px -0.5px, rgba(18, 43, 165, 0.04) 0px 3px 3px -1.5px, rgba(18, 43, 165, 0.04) 0px 6px 6px -3px, rgba(18, 43, 165, 0.04) 0px 12px 12px -6px',
        'cu-sm': 'rgba(13, 21, 48, 0.04) 0px 4px 4px 0px',
        'cu-xl': 'rgba(0, 0, 0, 0.17) -34px -13px 37px 0px, rgba(0, 0, 0, 0.2) -9px -3px 20px 0px',
      },
      maxWidth: {
        'page': '1200px',
      },
    },
  },
  plugins: [],
}
