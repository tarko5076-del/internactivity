/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#f7f9fb',
          dim: '#d8dadc',
          bright: '#f7f9fb',
          'container-lowest': '#ffffff',
          'container-low': '#f2f4f6',
          container: '#eceef0',
          'container-high': '#e6e8ea',
          'container-highest': '#e0e3e5',
          variant: '#e0e3e5',
          tint: '#565e74',
        },
        'on-surface': {
          DEFAULT: '#191c1e',
          variant: '#45464d',
        },
        'inverse-surface': '#2d3133',
        'inverse-on-surface': '#eff1f3',
        outline: {
          DEFAULT: '#76777d',
          variant: '#c6c6cd',
        },
        primary: {
          DEFAULT: '#000000',
          container: '#131b2e',
          'on-container': '#7c839b',
          fixed: '#dae2fd',
          'fixed-dim': '#bec6e0',
        },
        'on-primary': {
          DEFAULT: '#ffffff',
          'fixed': '#131b2e',
          'fixed-variant': '#3f465c',
        },
        'inverse-primary': '#bec6e0',
        secondary: {
          DEFAULT: '#515f74',
          container: '#d5e3fd',
          'on-container': '#57657b',
          fixed: '#d5e3fd',
          'fixed-dim': '#b9c7e0',
        },
        'on-secondary': {
          DEFAULT: '#ffffff',
          'fixed': '#0d1c2f',
          'fixed-variant': '#3a485c',
        },
        tertiary: {
          DEFAULT: '#000000',
          container: '#002113',
          'on-container': '#009668',
          fixed: '#6ffbbe',
          'fixed-dim': '#4edea3',
        },
        'on-tertiary': {
          DEFAULT: '#ffffff',
          'fixed': '#002113',
          'fixed-variant': '#005236',
        },
        error: {
          DEFAULT: '#ba1a1a',
          container: '#ffdad6',
          'on-container': '#93000a',
        },
        'on-error': '#ffffff',
        background: '#f7f9fb',
        'on-background': '#191c1e',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        sm: '0.125rem',
        DEFAULT: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
      },
      boxShadow: {
        'ambient-diffused': '0px 4px 12px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}

