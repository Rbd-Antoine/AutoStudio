import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { fr } from '@/lib/typo'

// Page bands: white, the workshop grey, or the dark showroom where cars are shown.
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
        'py-16 sm:py-24',
        tone === 'atelier' && 'bg-atelier',
        tone === 'showroom' && 'bg-showroom text-white',
        className,
      )}
    >
      <div className="page-container">{children}</div>
    </section>
  )
}

/** A section's heading: the studio light, the title, and an optional lead. Left-aligned. */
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
      <span className="light-bar" aria-hidden="true" />
      <Tag
        id={id}
        className={cn(
          'font-display mt-5 font-extrabold',
          // The size comes before the line height: tailwind-merge drops a leading-* that precedes a text-* size.
          Tag === 'h1' ? 'text-[clamp(2.5rem,5.4vw,4.25rem)]' : 'text-[clamp(2rem,4.2vw,3.25rem)]',
          'leading-[0.98]',
          tone === 'dark' ? 'text-white' : 'text-ink',
        )}
      >
        {typeof title === 'string' ? fr(title) : title}
      </Tag>
      {lead && (
        <p className={cn('mt-5 max-w-2xl text-lg leading-relaxed', tone === 'dark' ? 'text-[#C9CDD3]' : 'text-[#4A4F57]')}>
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
