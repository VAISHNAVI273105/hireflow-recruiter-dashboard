/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        canvas: '#F7F8FC',
        sidebar: '#171B2D',
        brand: {
          DEFAULT: '#635BDB',
          secondary: '#8B83F6',
          soft: '#EEF0FF',
        },
        ink: {
          DEFAULT: '#202338',
          muted: '#85899E',
        },
        status: {
          success: '#16A36A',
          warning: '#E6A23C',
          danger: '#E05260',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 27, 45, 0.04), 0 4px 16px rgba(23, 27, 45, 0.03)',
        'card-hover': '0 4px 12px rgba(23, 27, 45, 0.06), 0 8px 24px rgba(99, 91, 219, 0.06)',
        popover: '0 8px 30px rgba(23, 27, 45, 0.12)',
      },
    },
  },
  plugins: [],
};
