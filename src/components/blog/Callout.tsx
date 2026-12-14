// A highlighted note inside an article or the guide ("À savoir", "Conseil"): the studio-light bar
// on the left marks it, no icon.
export function Callout({ label, html }: { label: string; html: string }) {
  return (
    <aside className="not-prose my-7 rounded-r-lg border-l-4 border-as-action bg-as-surface px-5 py-4">
      <p className="text-sm font-bold text-ink">{label}</p>
      <div
        className="mt-1 text-[15px] leading-relaxed text-as-ink [&_a]:text-as-amber [&_a]:underline [&_em]:italic [&_strong]:font-semibold [&_strong]:text-ink"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </aside>
  )
}
