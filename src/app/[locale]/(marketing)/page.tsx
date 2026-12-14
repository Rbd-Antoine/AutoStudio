import type { Metadata } from 'next'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/routing'
import { SITE_URL } from '@/lib/site-config'
import { getPublicPricing, euros } from '@/lib/public-pricing'
import { getPublicTestimonials } from '@/lib/reviews'
import { H2, RULE, SOFT, TEXT_LINK } from '@/components/croquis/styles'
import { PricingPlans } from '@/components/site/PricingPlans'
import { Faq } from '@/components/site/Faq'
import { Testimonials } from '@/components/site/Testimonials'
import { LandingViewedTracker } from './_components/LandingViewedTracker'
import { TrackedLink } from './_components/TrackedLink'
import { Hero } from './_home/Hero'
import { ThreeSteps } from './_home/ThreeSteps'
import { AnnotatedRender } from './_home/AnnotatedRender'
import { TargetedRetouch } from './_home/TargetedRetouch'
import { TwoExamples } from './_home/TwoExamples'
import { OwnBackground } from './_home/OwnBackground'
import { GuidesTeaser } from './_home/GuidesTeaser'
import { FinalCall } from './_home/FinalCall'
import { homeFaq } from './_home/home-faq'

// The home on Florelis' "Croquis" model (14/12/2026): the ink hero where the photo of a car is
// dropped, three steps drawn with pen arrows, one render annotated like a plan, the retouch, two
// more cars, the dealer's own showroom and the batch, then prices, questions, guides and a last
// call over a showroom. Prices and costs come from PricingConfig and AiFeature (never hardcoded):
// the page is static and refreshed within this window when an admin changes them.
export const revalidate = 60

const TITLE = 'AutoStudio : vos photos de voitures en photos de showroom'
const DESCRIPTION =
  "Prenez la voiture sur votre parc, AutoStudio la place dans un décor de concession en moins d'une minute, sans la modifier. Pour les garages et concessions. Essai gratuit, sans carte bancaire."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL, type: 'website', images: [{ url: '/compare/sportive/showroom-lumiere.webp' }] },
}

export default async function HomePage() {
  const [pricing, testimonials] = await Promise.all([getPublicPricing(), getPublicTestimonials()])
  const { plans, packs, freeCredits, renderCost, retouchCost } = pricing
  const cheapestPack = packs.reduce((a, b) => (b.price < a.price ? b : a), packs[0])
  const freeRenders = Math.floor(freeCredits / renderCost)

  return (
    <>
      <LandingViewedTracker />
      <Hero freeRenders={freeRenders} />
      <ThreeSteps />
      <AnnotatedRender />
      <TargetedRetouch retouchCost={retouchCost} />
      <TwoExamples />
      <OwnBackground />

      <section id="tarifs" aria-labelledby="tarifs-title" className={cn('section-y', RULE)}>
        <div className="page-container">
          <h2 id="tarifs-title" className={cn(H2, 'max-w-[14em]')}>Des prix affichés, sans engagement.</h2>
          <p className={cn('mt-4 max-w-[38em] text-base md:text-xl', SOFT)}>
            Commencez avec {freeRenders} rendus offerts chaque mois. Passez à un abonnement quand vos annonces le demandent,
            résiliable à tout moment.
          </p>
          <div className="mt-12">
            <PricingPlans plans={plans} renderCost={renderCost} location="home_pricing" />
          </div>
          <div className={cn('mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between', SOFT)}>
            <p>
              Besoin ponctuel ? Des packs de crédits à partir de {euros(cheapestPack.price)} ({cheapestPack.credits} crédits), sans
              abonnement. Paiement sécurisé par Stripe.
            </p>
            <TrackedLink href="/pricing" ctaId="home_pricing_details" label="Voir le détail des tarifs" location="home_pricing" className="btn btn-secondary shrink-0">
              Voir le détail des tarifs
            </TrackedLink>
          </div>
        </div>
      </section>

      <Testimonials items={testimonials} />

      <section id="faq" aria-labelledby="faq-title" className={cn('section-y', RULE)}>
        <div className="page-container">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 id="faq-title" className={cn(H2, 'max-w-[14em]')}>Vos questions, avant d&apos;essayer.</h2>
            <p className={SOFT}>
              Une autre question ? <Link href="/contact" className={TEXT_LINK}>Écrivez-nous</Link>.
            </p>
          </div>
          <Faq items={homeFaq({ freeCredits, renderCost, retouchCost })} columns={2} />
        </div>
      </section>

      <GuidesTeaser />
      <FinalCall freeRenders={freeRenders} />
    </>
  )
}
