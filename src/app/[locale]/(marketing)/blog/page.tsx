import type { Metadata } from 'next'
import { getAllArticles, SITE_URL } from '@/lib/blog'
import { BlogImage } from '@/components/blog/BlogImage'
import { PageIntro } from '@/components/site/PageIntro'
import { ArticleCard, Breadcrumbs } from '@/components/site/Article'

const DESCRIPTION = "Conseils terrain pour concessions : vendre plus vite, se conformer à l'AI Act sur les mentions IA, et publier de meilleures annonces."

export const metadata: Metadata = {
  title: 'Blog',
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: { title: 'Blog | AutoStudio', description: DESCRIPTION, url: `${SITE_URL}/blog`, type: 'website' },
}

export default function BlogIndexPage() {
  const articles = getAllArticles()
  // Featured articles first, then the rest, newest first as getAllArticles returns them.
  const ordered = [...articles.filter(a => a.frontmatter.featured), ...articles.filter(a => !a.frontmatter.featured)]

  return (
    <>
      <div className="page-container pt-8">
        <Breadcrumbs items={[{ href: '/', label: 'Accueil' }, { label: 'Blog' }]} />
      </div>
      <PageIntro
        title="Le métier de vendeur de voitures, pas le gadget IA."
        lead="Vendre plus vite, rester conforme sur les mentions IA, publier de meilleures annonces : des articles écrits pour les professionnels de l'automobile."
      />
      <div className="page-container pb-20 sm:pb-24">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {ordered.map(article => {
            const { title, description, slug, category, readingTime, image, imageAlt } = article.frontmatter
            return (
              <li key={slug}>
                <ArticleCard
                  headingLevel="h2"
                  href={`/blog/${slug}`}
                  title={title}
                  description={description}
                  meta={`${category}. ${readingTime} min de lecture.`}
                  image={<BlogImage src={image} alt={imageAlt} title={title} />}
                />
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
