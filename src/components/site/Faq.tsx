import type { ReactNode } from 'react'
import { fr } from '@/lib/typo'

export interface FaqItem {
  q: string
  a: string
}

// Questions as native disclosure widgets: keyboard and screen-reader support for free, no script,
// and the answers stay in the HTML for search engines (with the FAQPage data below).
export function Faq({ items, jsonLd = true }: { items: FaqItem[]; jsonLd?: boolean }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(i => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  }
  return (
    <div className="divide-y divide-[#E3E5E8] border-y border-[#E3E5E8]">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
      {items.map(item => (
        <details key={item.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 text-left text-[1.0625rem] font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
            {fr(item.q)}
            <Plus />
          </summary>
          <p className="max-w-2xl pb-5 pr-10 leading-relaxed text-[#4A4F57]">{fr(item.a)}</p>
        </details>
      ))}
    </div>
  )
}

function Plus(): ReactNode {
  return (
    <span aria-hidden="true" className="relative mt-1 h-5 w-5 shrink-0">
      <span className="absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 rounded bg-ink" />
      <span className="absolute left-1/2 top-0 h-5 w-0.5 -translate-x-1/2 rounded bg-ink transition-transform duration-200 group-open:rotate-90 group-open:opacity-0" />
    </span>
  )
}
