// A highlighted note inside an article or the guide ("À savoir", "Conseil"): the studio-light bar
// on the left marks it, no icon.
export function Callout({ label, html }: { label: string; html: string }) {
  return (
    <aside className="not-prose my-7 rounded-r-lg border-l-4 border-[#F2A93B] bg-atelier px-5 py-4">
      <p className="text-sm font-bold text-ink">{label}</p>
      <div
        className="mt-1 text-[15px] leading-relaxed text-[#33373D] [&_a]:text-[#7A4505] [&_a]:underline [&_em]:italic [&_strong]:font-semibold [&_strong]:text-ink"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </aside>
  )
}
