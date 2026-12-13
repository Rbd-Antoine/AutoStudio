import { Breadcrumbs } from '@/components/site/Article'

// The legal pages: one reading column, numbered sections, the date of the last update.
export function LegalPageLayout({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="page-container max-w-3xl pb-20 pt-8">
      <Breadcrumbs items={[{ href: '/', label: 'Accueil' }, { label: title }]} />
      <h1 className="font-display mt-8 text-[clamp(2rem,4.5vw,3rem)] font-extrabold leading-[1.02] text-ink">{title}</h1>
      <p className="mt-3 text-sm text-[#5B616B]">Dernière mise à jour : {updated}</p>
      <div className="mt-10 flex flex-col gap-9">{children}</div>
    </div>
  )
}

export function LegalSection({ n, title, children }: { n?: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold text-ink">
        {n ? `${n}. ` : ''}
        {title}
      </h2>
      <div className="flex flex-col gap-3 text-[15px] leading-relaxed text-[#33373D] [&_a]:text-[#7A4505] [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-ink [&_strong]:text-ink [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  )
}
