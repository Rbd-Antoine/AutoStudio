import type { PublicTestimonial } from '@/lib/reviews'
import { cn } from '@/lib/utils'
import { H2, NOTE, RULE } from '@/components/croquis/styles'

// Real, admin-approved reviews only (src/lib/reviews.ts). With none, the section is not rendered:
// no invented quote, and no founder's word, ever stands in for a customer. Set as Florelis sets
// its quotes: an amber rule, the words, the name in the hand.
export function Testimonials({ items }: { items: PublicTestimonial[] }) {
  if (items.length === 0) return null
  return (
    <section id="avis" aria-labelledby="avis-title" className={cn('section-y', RULE)}>
      <div className="page-container">
        <h2 id="avis-title" className={H2}>Ils l&apos;utilisent pour leurs annonces.</h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-2">
          {items.slice(0, 6).map((t, i) => (
            <li key={`${t.name}-${i}`} className="border-l-2 border-as-action pl-5">
              <p className="text-as-amber" aria-label={`${t.stars} sur 5`}>
                {'★'.repeat(t.stars)}
                <span className="text-as-line">{'★'.repeat(Math.max(0, 5 - t.stars))}</span>
              </p>
              <blockquote className="mt-2 text-lg leading-relaxed text-as-ink">« {t.quote} »</blockquote>
              <p className={cn(NOTE, 'mt-2')}>— {[t.name, t.role, t.location].filter(Boolean).join(', ')}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
