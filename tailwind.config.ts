import type { Config } from 'tailwindcss'
import tailwindcssAnimate from 'tailwindcss-animate'

const config: Config = {
  darkMode: 'media',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Dark surface (charcoal — primary background, unified across marketing + app) ─
        charcoal: {
          DEFAULT: '#14161A',
          50:  '#F4F5F6',
          100: '#E4E6E8',
          200: '#C7CBD0',
          300: '#9FA5AD',
          400: '#6D737C',
          500: '#4A4F57',
          600: '#33363C',
          700: '#24262B',
          800: '#1D2026',
          900: '#0B0C0F',
        },
        // ── Off-white text on dark surfaces ──────────────────────────────
        offwhite: {
          DEFAULT: '#F4F5F7',
          50:  '#FFFFFF',
          100: '#FDFDFE',
          200: '#F4F5F7',
          300: '#E4E6E9',
          400: '#CBCED3',
          500: '#AEB2B9',
          600: '#8B8F97',
          700: '#6A6E75',
          800: '#494C52',
          900: '#2C2E32',
        },
        // ── Tungsten amber (primary accent, the home page's studio light; 400 = #F2A93B there).
        //    500 and up stay dark enough for white text on buttons and for links on white. ──
        accent: {
          DEFAULT: '#B86A0A',
          50:  '#FFF8EC',
          100: '#FDEDD0',
          200: '#F9D9A1',
          300: '#F5C26A',
          400: '#F2A93B',
          500: '#B86A0A',
          600: '#9A5806',
          700: '#7A4505',
          800: '#5C3404',
          900: '#3F2403',
        },
        // ── Accent glow (kept as token name for shadow/gradient utilities) ─
        glow: {
          DEFAULT: '#B86A0A',
          50:  '#FFF8EC',
          100: '#FDEDD0',
          200: '#F9D9A1',
          300: '#F5C26A',
          400: '#F2A93B',
          500: '#B86A0A',
          600: '#9A5806',
          700: '#7A4505',
          800: '#5C3404',
          900: '#3F2403',
        },
        // ── Site palette (DESIGN.md): white pages, a cool workshop grey for alternate bands, a
        //    graphite ink, an anthracite "showroom" for the bands where the cars are shown. ──
        ink:      '#1B1E22',
        atelier:  '#F2F3F5',
        showroom: { DEFAULT: '#17191D', 2: '#202329', line: '#2E3238' },
        // ── Shadcn/ui tokens ─────────────────────────────────────────────
        border:     'hsl(var(--border))',
        input:      'hsl(var(--input))',
        ring:       'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary:   { DEFAULT: 'hsl(var(--primary))',   foreground: 'hsl(var(--primary-foreground))'   },
        secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        muted:     { DEFAULT: 'hsl(var(--muted))',     foreground: 'hsl(var(--muted-foreground))'     },
        card:      { DEFAULT: 'hsl(var(--card))',      foreground: 'hsl(var(--card-foreground))'      },
      },
      // One family (Archivo, src/lib/fonts.ts). `font-display` is not a family here: it is a
      // utility in globals.css that sets the same family in its condensed width.
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg:  'var(--radius)',
        md:  'calc(var(--radius) - 2px)',
        sm:  'calc(var(--radius) - 4px)',
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      backgroundImage: {
        'glow-radial':        'radial-gradient(ellipse at 50% 0%, rgba(242,169,59,0.10) 0%, transparent 70%)',
        'grain':              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
      },
      animation: {
        'marquee':        'marquee 30s linear infinite',
        'marquee-rev':    'marquee-rev 30s linear infinite',
        'counter':        'counter 2s ease-out forwards',
        'fade-up':        'fade-up 0.6s ease-out forwards',
        'glow-pulse':     'glow-pulse 3s ease-in-out infinite',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up':   'accordion-up 0.2s ease-out',
      },
      keyframes: {
        marquee:          { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        'marquee-rev':    { '0%': { transform: 'translateX(-50%)' }, '100%': { transform: 'translateX(0)' } },
        'fade-up':        { from: { opacity: '0', transform: 'translateY(24px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'glow-pulse':     { '0%, 100%': { opacity: '0.4' }, '50%': { opacity: '0.8' } },
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up':   { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
      },
      boxShadow: {
        'accent-sm':  '0 1px 2px rgba(20,22,26,0.08), 0 4px 12px -4px rgba(184,106,10,0.35)',
        'accent-md':  '0 1px 2px rgba(20,22,26,0.08), 0 10px 24px -8px rgba(184,106,10,0.40)',
                'card':     '0 1px 3px rgba(20,22,26,0.05), 0 8px 24px -4px rgba(20,22,26,0.08)',
        'card-hover': '0 1px 3px rgba(20,22,26,0.06), 0 16px 40px -4px rgba(20,22,26,0.12)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
}
export default config
