import { SiteHeader } from '@/components/site/SiteHeader'
import { SiteFooter } from '@/components/site/SiteFooter'
import { hand } from '@/lib/fonts'

// The hand-written notes' font is declared here, so only the public pages preload it.
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={hand.variable}>
      <SiteHeader />
      <main id="contenu">{children}</main>
      <SiteFooter />
    </div>
  )
}
