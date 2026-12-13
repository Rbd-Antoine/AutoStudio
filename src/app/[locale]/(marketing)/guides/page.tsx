import type { Metadata } from 'next'
import Image from 'next/image'
import { getPublishedGuides, GUIDE_CATEGORIES, SITE_URL } from '@/lib/guides'
import { PageIntro } from '@/components/site/PageIntro'
import { ArticleCard, Breadcrumbs } from '@/components/site/Article'
import { CtaBand } from '@/components/site/CtaBand'

// The guides' index: published guides by category. Rebuilt every hour so a guide whose date
// comes appears without a deploy.
export const revalidate = 3600

const TITLE = 'Guides photo pour vendeurs de voitures'
const DESCRIPTION = "Photographier, préparer et présenter un véhicule d'occasion : des guides pratiques pour concessions et vendeurs, de la prise de vue à l'annonce."

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | AutoStudio` },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/guides` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/guides`, type: 'website' },
}

export default function GuidesIndexPage() {
  const guides = getPublishedGuides()
  const byCategory = GUIDE_CATEGORIES.map(c => ({ category: c, guides: guides.filter(g => g.frontmatter.categorie === c) })).filter(s => s.guides.length > 0)
  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: TITLE,
    itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/guides/${g.frontmatter.slug}`, name: g.frontmatter.title })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <div className="page-container pt-8">
        <Breadcrumbs items={[{ href: '/', label: 'Accueil' }, { label: 'Guides photo' }]} />
      </div>
      <PageIntro title={TITLE} lead={DESCRIPTION}>
        {byCategory.length > 1 && (
          <nav aria-label="Catégories" className="mt-8 flex flex-wrap gap-2">
            {byCategory.map(s => (
              <a key={s.category} href={`#cat-${slugify(s.category)}`} className="rounded-md border border-[#E3E5E8] px-3.5 py-2 text-sm font-medium text-[#33373D] hover:border-ink hover:text-ink">
                {s.category}
              </a>
            ))}
          </nav>
        )}
      </PageIntro>

      <div className="page-container flex flex-col gap-16 pb-20 sm:pb-24">
        {byCategory.map(section => (
          <section key={section.category} aria-labelledby={`cat-${slugify(section.category)}`}>
            <h2 id={`cat-${slugify(section.category)}`} className="font-display border-b border-[#E3E5E8] pb-3 text-[1.875rem] font-extrabold text-ink">
              {section.category}
            </h2>
            <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {section.guides.map(g => (
                <li key={g.frontmatter.slug}>
                  <ArticleCard
                    href={`/guides/${g.frontmatter.slug}`}
                    title={g.frontmatter.title}
                    description={g.frontmatter.description}
                    meta={`${g.frontmatter.temps_lecture} min de lecture`}
                    image={<Image src={g.frontmatter.image} alt={g.frontmatter.image_alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <CtaBand
        title="Votre voiture ne change pas. Son décor, si."
        body="Importez une photo prise au téléphone et recevez un rendu de showroom en moins d'une minute. Premiers rendus offerts, sans carte bancaire."
        location="guides_index"
      />
    </>
  )
}

function slugify(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
