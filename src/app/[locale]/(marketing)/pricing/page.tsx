import type { Metadata } from 'next'
import { Link } from '@/i18n/routing'
import { SITE_URL } from '@/lib/site-config'
import { getPublicPricing, euros, pricePerRender, type PublicPlan } from '@/lib/public-pricing'
import { PageIntro } from '@/components/site/PageIntro'
import { Band, SectionHeading, Check } from '@/components/site/Section'
import { PricingPlans } from '@/components/site/PricingPlans'
import { Faq, type FaqItem } from '@/components/site/Faq'
import { CtaBand } from '@/components/site/CtaBand'
import { TrackedLink } from '../_components/TrackedLink'
import { PricingViewedTracker } from '../_components/PricingViewedTracker'

// Plans, packs and costs are read from PricingConfig and AiFeature (never hardcoded), on the
// server: the page is static and refreshed within this window when an admin changes them.
export const revalidate = 60

const TITLE = 'Tarifs'
const DESCRIPTION =
  "Les prix d'AutoStudio : une offre gratuite chaque mois, trois abonnements sans engagement et des packs de crédits sans abonnement, débités photo par photo."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/pricing` },
  openGraph: { title: `${TITLE} | AutoStudio`, description: DESCRIPTION, url: `${SITE_URL}/pricing`, type: 'website' },
}

const SUPPORT: Record<PublicPlan['id'], string> = {
  FREE: 'Par email',
  ESSENTIAL: 'Prioritaire',
  PRO: 'Dédié',
  BUSINESS: 'Dédié prioritaire',
}

function credits(n: number) {
  return `${n} crédit${n > 1 ? 's' : ''}`
}

export default async function PricingPage() {
  const { plans, packs, freeCredits, renderCost, retouchCost, videoCost } = await getPublicPricing()
  const freeRenders = Math.floor(freeCredits / renderCost)

  const faq: FaqItem[] = [
    {
      q: "Qu'est-ce qu'un crédit ?",
      a: `L'unité de compte d'AutoStudio. Un rendu coûte ${credits(renderCost)}, une retouche ${credits(retouchCost)}${videoCost != null ? `, une vidéo ${credits(videoCost)} par format` : ''}. Si un rendu échoue, son crédit vous est rendu automatiquement.`,
    },
    {
      q: 'Les crédits non utilisés sont-ils reportés ?',
      a: "Les crédits de votre forfait, non : à chaque renouvellement, ils repartent au montant du forfait. Les crédits achetés en pack, eux, restent acquis d'un mois sur l'autre et sont utilisés après ceux du forfait.",
    },
    {
      q: "Que contient l'offre Découverte ?",
      a: `${credits(freeCredits)} chaque mois, sans carte bancaire, avec les quatre décors, votre propre fond et votre logo. Le premier rendu se fait dès l'inscription ; les suivants après la confirmation de votre adresse email.`,
    },
    {
      q: 'Puis-je changer de forfait ou résilier ?',
      a: "Oui, depuis la page Facturation de votre espace. Les abonnements sont sans engagement : une résiliation prend effet à la fin de la période déjà payée.",
    },
    {
      q: 'Puis-je acheter des crédits sans abonnement ?',
      a: 'Oui. Les packs de crédits s’achètent depuis votre espace, avec ou sans abonnement, en un paiement unique.',
    },
    {
      q: 'Comment se fait le paiement ?',
      a: "Par carte bancaire, sur la page de paiement sécurisée de Stripe. AutoStudio ne voit ni ne conserve vos numéros de carte. Les factures de votre abonnement sont accessibles depuis la page Facturation de votre espace.",
    },
    {
      q: 'Vous avez plus de volume ou plusieurs sites ?',
      a: 'Écrivez-nous ou réservez une démonstration : nous établissons un tarif sur mesure au-delà du forfait Business.',
    },
  ]

  return (
    <>
      <PricingViewedTracker source="pricing_page" />

      <PageIntro
        title="Des prix affichés, sans engagement."
        lead={`Commencez avec ${freeRenders} rendus offerts chaque mois, sans carte bancaire. Chaque forfait donne accès à tout : ils ne diffèrent que par le nombre de rendus et le niveau de support.`}
      />

      <section aria-label="Forfaits" className="pb-16 sm:pb-24">
        <div className="page-container">
          <PricingPlans plans={plans} renderCost={renderCost} location="pricing_page" ctaPrefix="pricing" />
          <p className="mt-6 text-sm text-[#5B616B]">Paiement mensuel par carte, sécurisé par Stripe. Résiliable à tout moment depuis votre espace.</p>
        </div>
      </section>

      <Band tone="atelier" labelledBy="packs-title">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
          <SectionHeading
            id="packs-title"
            title="Un besoin ponctuel ? Les packs."
            lead="Un paiement unique, sans abonnement. Les crédits d'un pack restent acquis d'un mois sur l'autre et s'ajoutent à ceux de votre forfait."
          />
          <ul className="grid gap-4 sm:grid-cols-3">
            {packs.map(pack => {
              const renders = Math.floor(pack.credits / renderCost)
              const perRender = pricePerRender(pack, renderCost)
              return (
                <li key={pack.id} className="flex flex-col rounded-xl border border-[#E3E5E8] bg-white p-6">
                  <p className="font-display text-[2.25rem] font-extrabold leading-none tabular-nums text-ink">{euros(pack.price)}</p>
                  <p className="mt-3 font-semibold text-ink">{credits(pack.credits)}</p>
                  <p className="mt-1 text-sm text-[#5B616B]">
                    {renders} rendus, soit {euros(Math.round(perRender * 100) / 100)} la photo
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="mt-8">
          <TrackedLink href="/signup" ctaId="pricing_packs_signup" label="Créer un compte" location="pricing_page" className="btn btn-secondary">
            Créer un compte pour acheter un pack
          </TrackedLink>
        </div>
      </Band>

      <Band labelledBy="compare-title">
        <SectionHeading id="compare-title" title="Ce que contient chaque forfait." />
        {/* relative: the cells' sr-only labels are absolutely positioned and would otherwise escape
            this scroller and widen the whole page on a phone. */}
        <div className="relative mt-10 overflow-x-auto rounded-xl border border-[#E3E5E8]">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <caption className="sr-only">Comparatif des forfaits AutoStudio</caption>
            <thead>
              <tr className="border-b border-[#E3E5E8] bg-atelier">
                <th scope="col" className="w-[30%] px-5 py-4 font-semibold text-[#5B616B]">Forfait</th>
                {plans.map(p => (
                  <th key={p.id} scope="col" className="px-5 py-4 font-display text-lg font-extrabold text-ink">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="text-[#33373D]">
              <Row label="Prix par mois">{plans.map(p => <Cell key={p.id}>{euros(p.promoPrice ?? p.price)}</Cell>)}</Row>
              <Row label="Rendus par mois">{plans.map(p => <Cell key={p.id}>{Math.floor(p.credits / renderCost)}</Cell>)}</Row>
              <Row label="Prix par photo">
                {plans.map(p => {
                  const per = pricePerRender({ price: p.promoPrice ?? p.price, credits: p.credits }, renderCost)
                  return <Cell key={p.id}>{per > 0 ? euros(Math.round(per * 100) / 100) : 'Offert'}</Cell>
                })}
              </Row>
              <Row label="Les 4 décors, votre fond, votre logo">{plans.map(p => <Cell key={p.id}><Yes /></Cell>)}</Row>
              <Row label="Lots de 5 photos, téléchargement groupé">{plans.map(p => <Cell key={p.id}><Yes /></Cell>)}</Row>
              <Row label={`Retouche en une phrase (${credits(retouchCost)})`}>{plans.map(p => <Cell key={p.id}><Yes /></Cell>)}</Row>
              {videoCost != null && <Row label={`Vidéos pour les réseaux (${credits(videoCost)} par format)`}>{plans.map(p => <Cell key={p.id}><Yes /></Cell>)}</Row>}
              <Row label="Support">{plans.map(p => <Cell key={p.id}>{SUPPORT[p.id]}</Cell>)}</Row>
            </tbody>
          </table>
        </div>

        <div className="mt-10 flex flex-col gap-5 rounded-xl bg-showroom p-6 text-white sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-display text-2xl font-extrabold">Un groupe, plusieurs sites, beaucoup de volume ?</h3>
            <p className="mt-2 text-[#C9CDD3]">Un tarif sur mesure au-delà du forfait Business, et un accompagnement pour vos équipes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/book-a-demo" className="btn btn-primary">Réserver une démo</Link>
            <Link href="/contact?type=enterprise" className="btn btn-ghost-light">Nous écrire</Link>
          </div>
        </div>
      </Band>

      <Band id="faq" tone="atelier" labelledBy="faq-title">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14">
          <SectionHeading id="faq-title" title="Questions sur les tarifs" />
          <Faq items={faq} />
        </div>
      </Band>

      <CtaBand body={`${freeRenders} rendus offerts chaque mois, sans carte bancaire. Passez à un forfait quand vous voulez.`} location="pricing_final" />
    </>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-b border-[#E3E5E8] last:border-0">
      <th scope="row" className="px-5 py-3.5 font-medium text-[#4A4F57]">{label}</th>
      {children}
    </tr>
  )
}

function Cell({ children }: { children: React.ReactNode }) {
  return <td className="px-5 py-3.5 tabular-nums">{children}</td>
}

function Yes() {
  return (
    <>
      <Check className="mt-0" />
      <span className="sr-only">Inclus</span>
    </>
  )
}
