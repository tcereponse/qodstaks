module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvasBg: '#0f172a',
        canvasText: '#e2e8f0',
      },
      spacing: {
        128: '128px',
      },
    },
  },
  plugins: [],
};
