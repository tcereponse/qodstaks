import type { Config } from 'tailwindcss';
import { nextui } from '@nextui-org/react';

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#0f172a',
        secondary: 'rgba(255, 255, 255, 0.1)',
        text: '#e2e8f0',
      },
      backdropBlur: {
        glass: '10px',
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1), #0f172a)',
      },
    },
  },
  plugins: [
    nextui({
      themes: {
        dark: {
          colors: {
            background: '#0f172a',
            foreground: '#e2e8f0',
            primary: {
              DEFAULT: '#3b82f6',
              foreground: '#ffffff',
            },
            secondary: {
              DEFAULT: 'rgba(255, 255, 255, 0.1)',
              foreground: '#e2e8f0',
            },
          },
        },
      },
    }),
  ],
} satisfies Config;