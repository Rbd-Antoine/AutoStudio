import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { fr } from '@/lib/typo'

export interface FaqItem {
  q: string
  a: string
}

// Questions as native disclosure widgets: keyboard and screen-reader support for free, no script,
// and the answers stay in the HTML for search engines (with the FAQPage data below). With
// columns={2} (the home, as on Florelis) the questions are split into two independent lists from
// lg up: opening one never pushes its neighbour in the other column.
export function Faq({ items, jsonLd = true, columns = 1 }: { items: FaqItem[]; jsonLd?: boolean; columns?: 1 | 2 }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(i => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  }
  const half = columns === 2 ? Math.ceil(items.length / 2) : items.length
  const lists = columns === 2 ? [items.slice(0, half), items.slice(half)] : [items]
  return (
    <div className={columns === 2 ? 'grid gap-x-12 lg:grid-cols-2' : undefined}>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
      {lists.map((list, i) => (
        <div key={i} className={cn('divide-y divide-as-line border-b border-as-line', i === 0 ? 'border-t' : 'lg:border-t')}>
          {list.map(item => (
            <details key={item.q} className="group py-1">
              <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 py-4 text-left text-[1.0625rem] font-semibold text-as-ink marker:hidden [&::-webkit-details-marker]:hidden">
                {fr(item.q)}
                <Plus />
              </summary>
              <p className="max-w-2xl pb-5 pr-10 leading-relaxed text-as-muted">{fr(item.a)}</p>
            </details>
          ))}
        </div>
      ))}
    </div>
  )
}

function Plus(): ReactNode {
  return (
    <span aria-hidden="true" className="relative mt-1 h-5 w-5 shrink-0">
      <span className="absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 rounded bg-as-ink" />
      <span className="absolute left-1/2 top-0 h-5 w-0.5 -translate-x-1/2 rounded bg-as-ink transition-transform duration-200 group-open:rotate-90 group-open:opacity-0" />
    </span>
  )
}
