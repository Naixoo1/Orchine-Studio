import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          ecru: '#F5F3EF',
          bone: '#EAE6DF',
          sand: '#C9C2B6',
          noir: '#121214',
          charcoal: '#1C1C1F',
          muted: '#737378',
        },
        botanical: {
          eucalyptus: '#8A9A86',
          marigold: '#D6CBB8',
          orchid: '#C9C2B6',
          blossom: '#E4C5C1',
          cream: '#F5F3EF',
          peach: '#C99E7A',
          indigo: '#485C91',
          oak: '#4A3C31',
          iron: '#2E2B2A',
          sage: '#7C8C78',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        luxury: '0.16em',
        editorial: '0.1em',
      },
    },
  },
  plugins: [],
};

export default config;
