import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPublishedGuide, getPublishedGuides, relatedGuides, unpublishLinks, SITE_URL } from '@/lib/guides'
import { ArticleBody } from '@/components/blog/ArticleBody'
import { ArticleCard, ArticleHeader, formatDateFr } from '@/components/site/Article'
import { CtaBand } from '@/components/site/CtaBand'

// One photo guide. Guides not published yet are not served (404); the page is regenerated every
// hour, so a guide goes live on its date without a deploy.
export const revalidate = 3600
export const dynamicParams = true

export function generateStaticParams() {
  return getPublishedGuides().map(g => ({ slug: g.frontmatter.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const guide = getPublishedGuide(slug)
  if (!guide) return {}
  const { meta_title, description, image, image_alt, date } = guide.frontmatter
  const url = `${SITE_URL}/guides/${slug}`
  return {
    title: { absolute: meta_title },
    description,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: meta_title, description, url, publishedTime: date, images: [{ url: image, alt: image_alt }] },
    twitter: { card: 'summary_large_image', title: meta_title, description, images: [image] },
  }
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = getPublishedGuide(slug)
  if (!guide) notFound()
  const { title, description, categorie, date, temps_lecture, auteur, image, image_alt, image_legende } = guide.frontmatter
  const url = `${SITE_URL}/guides/${slug}`
  // Links to guides scheduled later read as plain text until their date.
  const segments = guide.segments.map(s => ('html' in s ? { ...s, html: unpublishLinks(s.html) } : s))
  const related = relatedGuides(guide)

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    datePublished: date,
    dateModified: date,
    author: { '@type': 'Person', name: auteur },
    publisher: { '@type': 'Organization', name: 'AutoStudio', url: SITE_URL },
    image: `${SITE_URL}${image}`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  }
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}/guides` },
      { '@type': 'ListItem', position: 3, name: title, item: url },
    ],
  }
  const faqLd = guide.faqItems.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqItems.map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answerText } })),
  } : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}

      <article className="page-container max-w-3xl pb-20 pt-8">
        <ArticleHeader
          breadcrumbs={[{ href: '/', label: 'Accueil' }, { href: '/guides', label: 'Guides photo' }, { label: categorie }]}
          category={categorie}
          title={title}
          description={description}
          meta={<>{auteur}, le <time dateTime={date}>{formatDateFr(date)}</time>. {temps_lecture} min de lecture.</>}
          image={{ src: image, alt: image_alt, caption: image_legende }}
        />
        <div className="mt-10">
          <ArticleBody segments={segments} />
        </div>
      </article>

      {related.length > 0 && (
        <aside aria-labelledby="guides-lies" className="border-t border-as-line bg-as-surface py-16">
          <div className="page-container">
            <h2 id="guides-lies" className="font-display text-[1.875rem] font-extrabold text-ink">À lire aussi</h2>
            <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-3">
              {related.map(g => (
                <li key={g.frontmatter.slug}>
                  <ArticleCard
                    href={`/guides/${g.frontmatter.slug}`}
                    title={g.frontmatter.title}
                    description={g.frontmatter.description}
                    meta={`${g.frontmatter.temps_lecture} min de lecture`}
                    image={<Image src={g.frontmatter.image} alt={g.frontmatter.image_alt} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />}
                  />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}

      <CtaBand body="Essayez sur vos propres photos : premiers rendus offerts, sans carte bancaire." location="guide_article" />
    </>
  )
}
