import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllArticles, getArticleBySlug, SITE_URL } from '@/lib/blog'
import { BlogImage } from '@/components/blog/BlogImage'
import { ArticleBody } from '@/components/blog/ArticleBody'
import { ArticleHeader, formatDateFr } from '@/components/site/Article'
import { CtaBand } from '@/components/site/CtaBand'

export function generateStaticParams() {
  return getAllArticles().map((article) => ({ slug: article.frontmatter.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) return {}

  const { title, description, image, imageAlt, date, updated } = article.frontmatter
  const url = `${SITE_URL}/blog/${slug}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title,
      description,
      url,
      publishedTime: date,
      modifiedTime: updated,
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) notFound()

  const { frontmatter, segments, faqItems } = article
  const { title, description, author, authorRole, date, updated, readingTime, image, imageAlt, category } = frontmatter
  const url = `${SITE_URL}/blog/${slug}`

  const blogPostingLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    datePublished: date,
    dateModified: updated,
    author: { '@type': 'Person', name: author },
    image: `${SITE_URL}${image}`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: title, item: url },
    ],
  }

  const faqPageLd = faqItems.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answerText },
    })),
  } : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      {faqPageLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageLd) }} />
      )}

      <article className="page-container max-w-3xl pb-20 pt-8">
        <ArticleHeader
          breadcrumbs={[{ href: '/', label: 'Accueil' }, { href: '/blog', label: 'Blog' }, { label: title }]}
          category={category}
          title={title}
          description={description}
          meta={<>{author}, {authorRole}. Le <time dateTime={date}>{formatDateFr(date)}</time>, {readingTime} min de lecture.</>}
        />
        <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-card bg-as-surface">
          <BlogImage src={image} alt={imageAlt} title={title} priority />
        </div>
        <div className="mt-10">
          <ArticleBody segments={segments} />
        </div>
      </article>

      <CtaBand body="Essayez sur vos propres photos : premiers rendus offerts, sans carte bancaire." location="blog_article" />
    </>
  )
}
