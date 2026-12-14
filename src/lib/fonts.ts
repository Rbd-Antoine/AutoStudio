import localFont from 'next/font/local'
import { Inter, Permanent_Marker } from 'next/font/google'

// The chart of 14/12/2026, taken from Florelis ("Croquis"): condensed Archivo for headings, Inter
// for text; notes and captions written with a felt marker (14/12/2026, in place of Florelis' drafting
// hand, judged too far from a car lot).

// Headings: Archivo with its width fixed at 75 % (Google Fonts css2 `Archivo:wdth,wght@75,100..900`,
// latin subset, every weight), self-hosted: 36 kB, where Google's file with the whole width axis
// weighed about 88 kB. Archivo is under the SIL Open Font License, which allows hosting it.
export const archivo = localFont({
  src: [{ path: './archivo-75-latin.woff2', weight: '100 900', style: 'normal' }],
  declarations: [
    { prop: 'font-stretch', value: '75%' },
    { prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' },
  ],
  // next/font's automatic fallback would match Archivo at its normal width: every condensed title
  // would wrap wider until Archivo arrived, and the page would jump. 'Archivo Condensed Fallback'
  // (globals.css) is Arial shrunk to the condensed lettering, so the first paint wraps like the last.
  adjustFontFallback: false,
  fallback: ['Archivo Condensed Fallback', 'Arial', 'sans-serif'],
  variable: '--font-archivo',
  display: 'swap',
})

// Text, on the site and in the app.
export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

// Notes and captions only (a hand-written label beside a picture), never a paragraph or a button.
// Permanent Marker: the felt pen a used-car lot writes its prices with on the windscreens. Its
// lower case is set as small capitals, so it stays for a few words, never a long sentence.
// Loaded by the layouts that use it (site and account pages), so the app does not preload it.
export const hand = Permanent_Marker({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-hand',
  display: 'swap',
})
