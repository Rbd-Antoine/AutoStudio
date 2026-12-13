import type { ReactNode } from 'react'
import { SectionHeading } from './Section'

// The top of an inner page: its title (the page's only h1), a lead, and whatever the page puts
// under them (buttons, a table of contents).
export function PageIntro({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section aria-labelledby="page-title" className="pb-10 pt-12 sm:pb-14 sm:pt-16">
      <div className="page-container">
        <SectionHeading as="h1" id="page-title" title={title} lead={lead} />
        {children}
      </div>
    </section>
  )
}
