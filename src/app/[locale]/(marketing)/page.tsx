import type { Metadata } from 'next'
import { Link } from '@/i18n/routing'
import { SITE_URL } from '@/lib/site-config'
import { getPublicPricing, euros } from '@/lib/public-pricing'
import { getPublicTestimonials } from '@/lib/reviews'
import { EXAMPLES_NOTE } from '@/lib/showcase'
import { Band, SectionHeading, Check } from '@/components/site/Section'
import { PricingPlans } from '@/components/site/PricingPlans'
import { Faq } from '@/components/site/Faq'
import { Testimonials } from '@/components/site/Testimonials'
import { CtaBand } from '@/components/site/CtaBand'
import { LandingViewedTracker } from './_components/LandingViewedTracker'
import { TrackedLink } from './_components/TrackedLink'
import { HeroDemo } from './_home/HeroDemo'
import { ProblemPairs } from './_home/ProblemPairs'
import { Steps } from './_home/Steps'
import { Showcase } from './_home/Showcase'
import { Features } from './_home/Features'
import { BatchGrid } from './_home/BatchGrid'
import { TimeCalculator } from './_home/BatchCalculator'
import { homeFaq } from './_home/home-faq'

// The home page sells by showing: a real render to compare from the first screen, the faults of a
// lot photo, the three steps, every example to try, then the prices and the objections. Prices
// and costs come from PricingConfig and AiFeature (never hardcoded): the page is static and
// refreshed within this window when an admin changes them.
export const revalidate = 60

const TITLE = 'AutoStudio : vos photos de voitures en photos de showroom'
const DESCRIPTION =
  "Prenez la voiture sur votre parc, AutoStudio la place dans un décor de concession en moins d'une minute, sans la modifier. Pour les garages et concessions. Essai gratuit, sans carte bancaire."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL, type: 'website', images: [{ url: '/compare/sportive/showroom-nuit.webp' }] },
}

export default async function HomePage() {
  const [pricing, testimonials] = await Promise.all([getPublicPricing(), getPublicTestimonials()])
  const { plans, packs, freeCredits, renderCost, retouchCost, videoCost } = pricing
  const cheapestPack = packs.reduce((a, b) => (b.price < a.price ? b : a), packs[0])
  const freeRenders = Math.floor(freeCredits / renderCost)

  return (
    <>
      <LandingViewedTracker />

      {/* Hero: the promise on the left, the product itself on the right. */}
      <section aria-labelledby="hero-title" className="overflow-hidden pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pt-16">
        <div className="page-container grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
          <div>
            <SectionHeading
              as="h1"
              id="hero-title"
              title="Vos photos de parc, en photos de showroom."
              lead="Photographiez la voiture là où elle est garée. AutoStudio remplace le parking, le grillage et le ciel gris par un décor de concession, sans toucher à la voiture, en moins d'une minute."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <TrackedLink href="/signup" ctaId="hero_signup" label="Essayer gratuitement" location="hero" className="btn btn-primary btn-lg">
                Essayer gratuitement
              </TrackedLink>
              <a href="#exemples" className="btn btn-secondary btn-lg">Voir les exemples</a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#4A4F57]">
              <li className="flex gap-2"><Check />{freeRenders} rendus offerts chaque mois</li>
              <li className="flex gap-2"><Check />Sans carte bancaire</li>
              <li className="flex gap-2"><Check />Sans engagement</li>
            </ul>
          </div>
          <HeroDemo />
        </div>

        <div className="page-container mt-14">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[#E3E5E8] pt-8 lg:grid-cols-4">
          <Fact value="< 1 min" label="par photo, en haute définition" />
          <Fact value="5 photos" label="par lot, rendues en même temps" />
          <Fact value="4 décors" label="et votre propre showroom" />
          <Fact value={`${renderCost} crédit${renderCost > 1 ? 's' : ''}`} label="par photo, recrédité en cas d'échec" />
        </dl>
        </div>
      </section>

      <Band tone="atelier" labelledBy="probleme-title">
        <SectionHeading
          id="probleme-title"
          title="Le parc ne fait pas vendre la voiture."
          lead="Sur une annonce, l'acheteur se fait une idée en une seconde. Trois défauts reviennent sur les photos prises sur le parc : le décor les efface tous."
        />
        <ProblemPairs />
      </Band>

      <Band id="comment-ca-marche" labelledBy="etapes-title">
        <SectionHeading id="etapes-title" title="Trois étapes, sans studio ni logiciel." lead="Tout se fait dans le navigateur, depuis un ordinateur ou un téléphone." />
        <Steps />
      </Band>

      <Band id="exemples" tone="showroom" labelledBy="exemples-title">
        <SectionHeading
          id="exemples-title"
          tone="dark"
          title="Essayez sur nos exemples."
          lead="Quatre voitures, quatre décors. Choisissez, puis faites glisser le curseur pour comparer avec la photo d'origine."
        />
        <Showcase note={EXAMPLES_NOTE} />
      </Band>

      <Band id="fonctionnalites" labelledBy="fonctions-title">
        <SectionHeading id="fonctions-title" title="Plus qu'un changement de fond." lead="Ce qu'il faut pour des annonces homogènes, à votre marque, et prêtes pour vos réseaux." />
        <Features retouchCost={retouchCost} videoCost={videoCost} />
      </Band>

      <Band id="lot" tone="atelier" labelledBy="lot-title">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
          <SectionHeading
            id="lot-title"
            title="Cinq photos d'un coup."
            lead="Glissez toutes les vues d'un véhicule, ou cinq voitures différentes. Elles sont rendues en même temps, dans le même décor : comptez de 30 à 90 secondes pour le lot, puis téléchargez tout en un fichier."
          />
          <BatchGrid />
        </div>
        <div className="mt-14">
          <TimeCalculator />
        </div>
      </Band>

      <Band id="tarifs" labelledBy="tarifs-title">
        <SectionHeading
          id="tarifs-title"
          title="Des prix affichés, sans engagement."
          lead={`Commencez avec ${freeRenders} rendus offerts chaque mois. Passez à un abonnement quand vos annonces le demandent, résiliable à tout moment.`}
        />
        <div className="mt-12">
          <PricingPlans plans={plans} renderCost={renderCost} location="home_pricing" />
        </div>
        <div className="mt-8 flex flex-col gap-4 text-[#4A4F57] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Besoin ponctuel ? Des packs de crédits à partir de {euros(cheapestPack.price)} ({cheapestPack.credits} crédits), sans abonnement.
            Paiement sécurisé par Stripe.
          </p>
          <TrackedLink href="/pricing" ctaId="home_pricing_details" label="Voir le détail des tarifs" location="home_pricing" className="btn btn-secondary shrink-0">
            Voir le détail des tarifs
          </TrackedLink>
        </div>
      </Band>

      <Testimonials items={testimonials} />

      <Band id="faq" tone="atelier" labelledBy="faq-title">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14">
          <SectionHeading id="faq-title" title="Vos questions, avant d'essayer." lead={<>Une autre question ? <Link href="/contact" className="font-semibold text-[#7A4505] underline underline-offset-4">Écrivez-nous</Link>.</>} />
          <Faq items={homeFaq({ freeCredits, renderCost, retouchCost })} />
        </div>
      </Band>

      <CtaBand body={`${freeRenders} rendus offerts chaque mois, sans carte bancaire. Votre premier rendu dès l'inscription.`} location="home_final" />
    </>
  )
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="font-display text-[1.75rem] font-extrabold leading-none text-ink sm:text-[2rem]">{value}</dt>
      <dd className="mt-1 text-sm leading-snug text-[#5B616B]">{label}</dd>
    </div>
  )
}
