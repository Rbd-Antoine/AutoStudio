import type { FaqItem } from '@/lib/markdown'

// The questions at the end of an article: every answer shown (they are short, and search engines
// read them with the page's FAQPage data).
export function FaqSection({ items, showHeading = true }: { items: FaqItem[]; showHeading?: boolean }) {
  return (
    <div className="not-prose my-8">
      {showHeading && <h2 className="font-display mb-4 text-[1.875rem] font-extrabold leading-tight text-ink">Questions fréquentes</h2>}
      <dl className="divide-y divide-[#E3E5E8] border-y border-[#E3E5E8]">
        {items.map(item => (
          <div key={item.question} className="py-4">
            <dt className="text-[1.0625rem] font-semibold text-ink">{item.question}</dt>
            <dd
              className="mt-1.5 text-[15px] leading-relaxed text-[#4A4F57] [&_a]:text-[#7A4505] [&_a]:underline [&_em]:italic [&_strong]:font-semibold [&_strong]:text-ink"
              dangerouslySetInnerHTML={{ __html: item.answerHtml }}
            />
          </div>
        ))}
      </dl>
    </div>
  )
}
