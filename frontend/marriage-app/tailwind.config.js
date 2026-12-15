/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        primary: {'50':'#fef2f2','100':'#fee2e2','200':'#fecaca','300':'#fca5a5','400':'#f87171','500':'#dc143c','600':'#b91c1c','700':'#8B0000','800':'#7f1d1d','900':'#450a0a'},
        secondary: {'50':'#fefcf3','100':'#fef9e7','200':'#fef3c7','300':'#fde68a','400':'#fcd34d','500':'#fbbf24','600':'#f59e0b','700':'#d97706','800':'#b45309','900':'#78350f'}
      }
    }
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        rencontrescouples: {
          'primary': '#8B0000',
          'primary-content': '#ffffff',
          'secondary': '#F5F5DC',
          'secondary-content': '#1f2937',
          'accent': '#DC143C',
          'accent-content': '#ffffff',
          'neutral': '#1f2937',
          'neutral-content': '#F5F5DC',
          'base-100': '#FAF0E6',
          'base-200': '#F5F5DC',
          'base-300': '#FEF9E7',
          'base-content': '#1f2937',
          'info': '#3b82f6',
          'info-content': '#ffffff',
          'success': '#22c55e',
          'success-content': '#ffffff',
          'warning': '#f59e0b',
          'warning-content': '#ffffff',
          'error': '#8B0000',
          'error-content': '#ffffff',
        }
      },
      'dark',
      'light'
    ],
  }
}
