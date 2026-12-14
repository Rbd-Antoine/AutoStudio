import { cn } from '@/lib/utils'

// The AutoStudio mark drawn in SVG: a studio in a rounded square, its amber light above a car on
// its floor, and the condensed wordmark beside it. On the ink footer (tone "light") the square
// gets a cream outline, or it would melt into the band.
export function LogoMark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn('h-8 w-8 shrink-0', className)}>
      <rect
        x="0.5" y="0.5" width="39" height="39" rx="9.5" fill="#15171A"
        stroke={tone === 'light' ? 'rgba(242, 239, 230, 0.35)' : 'none'}
      />
      <rect x="10" y="8.5" width="20" height="3.6" rx="1.8" fill="#F2A93B" />
      <rect x="12" y="19" width="16" height="8.5" rx="3" fill="#ECE8E1" />
      <path d="M8.5 31.5h23l-3-3.4h-17z" fill="#ECE8E1" />
    </svg>
  )
}

export function Logo({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark tone={tone} />
      <span
        className={cn(
          'font-display text-[1.5rem] font-extrabold uppercase leading-none tracking-[0.01em]',
          tone === 'dark' ? 'text-as-ink' : 'text-as-cream',
        )}
      >
        AutoStudio
      </span>
    </span>
  )
}
