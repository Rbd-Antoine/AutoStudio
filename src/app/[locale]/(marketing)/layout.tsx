import { SiteHeader } from '@/components/site/SiteHeader'
import { SiteFooter } from '@/components/site/SiteFooter'
import { note } from '@/lib/fonts'

// The notes' italic is declared here, so only the public pages preload it.
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={note.variable}>
      <SiteHeader />
      <main id="contenu">{children}</main>
      <SiteFooter />
    </div>
  )
}
