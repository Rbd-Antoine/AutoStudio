import { cn } from '@/lib/utils'

// Pen strokes in the manner of Florelis' sketches (ported 14/12/2026): a slightly uneven line
// ending in an open arrowhead.
// Purely decorative (aria-hidden): the text next to them carries the meaning.
const PATHS = {
  // short curve, pointing down-left
  downLeft: { d: 'M88 6 C 70 10, 40 22, 22 52', head: 'M14 40 L 21 54 L 34 47', box: '0 0 100 64' },
  // long curve, pointing right
  right: { d: 'M4 30 C 40 6, 90 4, 132 26', head: 'M118 14 L 133 27 L 116 34', box: '0 0 140 44' },
  // pointing down
  down: { d: 'M30 4 C 22 22, 24 40, 32 60', head: 'M22 50 L 32 62 L 40 49', box: '0 0 60 68' },
  // pointing up-right
  upRight: { d: 'M6 58 C 20 34, 46 16, 84 10', head: 'M70 2 L 86 10 L 72 20', box: '0 0 92 64' },
} as const

export function HandArrow({ dir, className }: { dir: keyof typeof PATHS; className?: string }) {
  const p = PATHS[dir]
  return (
    <svg viewBox={p.box} className={cn('overflow-visible', className)} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={p.d} />
      <path d={p.head} />
    </svg>
  )
}
