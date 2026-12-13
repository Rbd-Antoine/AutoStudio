import type { ReactNode } from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/routing'
import { cn } from '@/lib/utils'
import { fr } from '@/lib/typo'

// The pieces shared by the blog, the photo guides and the user guide: breadcrumbs, an article's
// header and the cards of an index. Light pages, one reading column.

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="text-sm text-[#5B616B]">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => (
          <li key={item.label} className="flex min-w-0 items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-ink hover:underline">{item.label}</Link>
            ) : (
              <span aria-current="page" className="truncate text-[#33373D]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function ArticleHeader({
  breadcrumbs,
  category,
  title,
  description,
  meta,
  image,
}: {
  breadcrumbs: { href?: string; label: string }[]
  category?: string
  title: string
  description: string
  meta: ReactNode
  image?: { src: string; alt: string; caption?: string }
}) {
  return (
    <header>
      <Breadcrumbs items={breadcrumbs} />
      {category && <p className="mt-8 text-sm font-semibold text-[#7A4505]">{category}</p>}
      <h1 className={cn('font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[1.0] text-ink', category ? 'mt-2' : 'mt-8')}>
        {fr(title)}
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-[#4A4F57]">{fr(description)}</p>
      <div className="mt-6 border-y border-[#E3E5E8] py-4 text-sm text-[#5B616B]">{meta}</div>
      {image && (
        <figure className="mt-10">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-atelier">
            <Image src={image.src} alt={image.alt} fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
          </div>
          {image.caption && <figcaption className="mt-3 text-sm leading-relaxed text-[#5B616B]">{fr(image.caption)}</figcaption>}
        </figure>
      )}
    </header>
  )
}

export function ArticleCard({
  href,
  image,
  title,
  description,
  meta,
  headingLevel: H = 'h3',
}: {
  href: string
  image: ReactNode
  title: string
  description: string
  meta: string
  headingLevel?: 'h2' | 'h3'
}) {
  return (
    <Link href={href} className="group flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-atelier">{image}</div>
      <H className="mt-4 text-lg font-bold leading-snug text-ink group-hover:underline group-hover:decoration-[#F2A93B] group-hover:decoration-2 group-hover:underline-offset-4">
        {fr(title)}
      </H>
      <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-[#4A4F57]">{fr(description)}</p>
      <p className="mt-3 text-sm text-[#5B616B]">{meta}</p>
    </Link>
  )
}

export function formatDateFr(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}
