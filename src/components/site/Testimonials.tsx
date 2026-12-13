import type { PublicTestimonial } from '@/lib/reviews'
import { Band, SectionHeading } from './Section'

// Real, admin-approved reviews only (src/lib/reviews.ts). With none, the section is not rendered:
// no invented quote ever stands in for a customer.
export function Testimonials({ items }: { items: PublicTestimonial[] }) {
  if (items.length === 0) return null
  return (
    <Band id="avis" labelledBy="avis-title">
      <SectionHeading id="avis-title" title="Ils l'utilisent pour leurs annonces" />
      <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, 6).map((t, i) => (
          <li key={`${t.name}-${i}`} className="flex flex-col rounded-xl border border-[#E3E5E8] bg-white p-6">
            <p className="text-[#C97F12]" aria-label={`${t.stars} sur 5`}>
              {'★'.repeat(t.stars)}
              <span className="text-[#D5D8DC]">{'★'.repeat(Math.max(0, 5 - t.stars))}</span>
            </p>
            <blockquote className="mt-3 flex-1 leading-relaxed text-[#33373D]">« {t.quote} »</blockquote>
            <p className="mt-5 text-sm">
              <span className="font-semibold text-ink">{t.name}</span>
              {(t.role || t.location) && (
                <span className="text-[#5B616B]">, {[t.role, t.location].filter(Boolean).join(', ')}</span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </Band>
  )
}
