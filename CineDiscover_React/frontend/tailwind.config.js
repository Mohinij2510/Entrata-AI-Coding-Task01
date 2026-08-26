/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#c0c1ff',
        'primary-container': '#8083ff',
        'on-primary': '#1000a9',
        surface: '#051424',
        'surface-low': '#0d1c2d',
        'surface-container': '#122131',
        'surface-high': '#1c2b3c',
        'surface-highest': '#273647',
        'on-surface': '#d4e4fa',
        'on-surface-variant': '#c7c4d7',
        outline: '#908fa0',
        'outline-variant': '#464554',
        secondary: '#ffb95f',
        error: '#ffb4ab'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      maxWidth: {
        'container-max': '1440px'
      }
    }
  },
  plugins: []
};
