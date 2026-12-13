import { Archivo } from 'next/font/google'

// The whole site and the app use one family, Archivo, in two widths (DESIGN.md): its condensed
// cut (font-stretch, the variable font's width axis) for headings echoes the logo's narrow
// wordmark; the normal width carries the text. One file serves both.
export const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-sans',
  display: 'swap',
})
