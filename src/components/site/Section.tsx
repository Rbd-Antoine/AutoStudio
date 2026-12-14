import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { fr } from '@/lib/typo'

// Page bands on Florelis' chart: the cream paper with a rule above (white), a white surface
// (atelier), or the ink band (showroom). The section rhythm is .section-y (globals.css).
export function Band({
  id,
  tone = 'white',
  className,
  children,
  labelledBy,
}: {
  id?: string
  tone?: 'white' | 'atelier' | 'showroom'
  className?: string
  children: ReactNode
  labelledBy?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'section-y',
        tone === 'white' && 'border-t border-as-line',
        tone === 'atelier' && 'border-t border-as-line bg-as-surface',
        tone === 'showroom' && 'on-ink bg-as-ink text-as-cream',
        className,
      )}
    >
      <div className="page-container">{children}</div>
    </section>
  )
}

/** A section's heading: the condensed title and an optional lead. Left-aligned. */
export function SectionHeading({
  id,
  title,
  lead,
  tone = 'light',
  className,
  as: Tag = 'h2',
}: {
  id?: string
  title: ReactNode
  lead?: ReactNode
  tone?: 'light' | 'dark'
  className?: string
  as?: 'h1' | 'h2'
}) {
  return (
    <div className={cn('max-w-3xl', className)}>
      <Tag
        id={id}
        className={cn(
          'font-display font-extrabold text-balance',
          // The size comes before the line height: tailwind-merge drops a leading-* that precedes a text-* size.
          Tag === 'h1' ? 'text-[40px] sm:text-[52px] xl:text-[64px]' : 'text-[40px] md:text-[56px]',
          'leading-[1]',
          tone === 'dark' ? 'text-as-cream' : 'text-as-ink',
        )}
      >
        {typeof title === 'string' ? fr(title) : title}
      </Tag>
      {lead && (
        <p className={cn('mt-4 max-w-[38em] text-base leading-relaxed md:text-xl', tone === 'dark' ? 'text-as-cream/80' : 'text-as-muted')}>
          {typeof lead === 'string' ? fr(lead) : lead}
        </p>
      )}
    </div>
  )
}

export function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={cn('mt-0.5 h-5 w-5 shrink-0', className)} fill="none">
      <circle cx="10" cy="10" r="9" fill="#F2A93B" fillOpacity="0.18" />
      <path d="m6 10.2 2.6 2.6L14 7.4" stroke="#9A5806" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
