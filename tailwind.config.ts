import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Core
        bg: {
          primary: '#0e1117',
          secondary: '#131720',
          tertiary: '#161b24',
          sidebar: '#0a0d12',
        },
        border: {
          DEFAULT: '#1a1f2a',
          light: '#1e2530',
          focus: '#2a3040',
        },
        text: {
          primary: '#e2e4e9',
          secondary: '#c8ccd4',
          muted: '#8a90a0',
          dim: '#5a6170',
          faint: '#4a5060',
          ghost: '#3a4050',
          invisible: '#2a3040',
        },
        // Brand
        copper: {
          DEFAULT: '#c17f4e',
          light: '#d49a6e',
          dark: '#a06838',
          muted: '#8b5a30',
        },
        // Semantic
        success: '#5A9E68',
        warning: '#E8A838',
        danger: '#C45650',
        info: '#6B9FC4',
        purple: '#8F84B8',
        blue: '#4A90D9',
        teal: '#4ECDC4',
        navy: '#7B8AB8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '2xs': '0.625rem', // 10px
        '3xs': '0.5rem',   // 8px
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}

export default config
