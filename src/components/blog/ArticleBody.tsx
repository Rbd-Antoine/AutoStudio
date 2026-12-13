import type { ContentSegment } from '@/lib/markdown'
import { Callout } from './Callout'
import { FaqSection } from './FaqSection'
import { BlogCTA } from './BlogCTA'
import { fr } from '@/lib/typo'

// Markdown segments of an article or a photo guide. Text gets French non-breaking spaces (the
// parser's HTML has no ' ?' or ' :' inside its tags).

export function ArticleBody({ segments }: { segments: ContentSegment[] }) {
  return (
    <div className="article-body">
      {segments.map((segment, i) => {
        switch (segment.type) {
          case 'html':
            return <div key={i} dangerouslySetInnerHTML={{ __html: fr(segment.html) }} />
          case 'callout':
            return <Callout key={i} label={segment.label} html={fr(segment.html)} />
          case 'faq':
            return <FaqSection key={i} items={segment.items.map(it => ({ ...it, question: fr(it.question), answerHtml: fr(it.answerHtml) }))} />
          case 'cta':
            return <BlogCTA key={i} html={fr(segment.html)} />
          default:
            return null
        }
      })}
    </div>
  )
}
