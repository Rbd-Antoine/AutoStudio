import { getPricingConfig, activePromo, creditPacks, listAiFeatures, type CreditPack } from './pricing'

// What the public pages show about prices, read from PricingConfig and AiFeature like the rest of
// the product (never hardcoded): the plans, the credit packs and what one render costs. Every plan
// has every feature: plans differ by their number of credits and their support.

export type PlanId = 'FREE' | 'ESSENTIAL' | 'PRO' | 'BUSINESS'

export interface PublicPlan {
  id: PlanId
  name: string
  pitch: string
  price: number
  credits: number
  promoPrice?: number
  promoLabel?: string
  features: string[]
  featured: boolean
  cta: string
  href: string
}

const META: Record<PlanId, Pick<PublicPlan, 'name' | 'pitch' | 'features' | 'featured' | 'cta' | 'href'>> = {
  FREE: {
    name: 'Découverte',
    pitch: 'Pour essayer sur vos propres voitures.',
    features: ['Les 4 décors, votre fond et votre logo', 'Téléchargement en haute définition', 'Sans carte bancaire'],
    featured: false,
    cta: 'Commencer gratuitement',
    href: '/signup',
  },
  ESSENTIAL: {
    name: 'Essentiel',
    pitch: 'Pour un garage qui publie chaque semaine.',
    features: ['Toutes les fonctionnalités', 'Support prioritaire'],
    featured: true,
    cta: 'Choisir Essentiel',
    href: '/signup?plan=essential',
  },
  PRO: {
    name: 'Pro',
    pitch: 'Pour une concession qui rentre du stock chaque jour.',
    features: ['Toutes les fonctionnalités', 'Support dédié'],
    featured: false,
    cta: 'Choisir Pro',
    href: '/signup?plan=pro',
  },
  BUSINESS: {
    name: 'Business',
    pitch: 'Pour les groupes et les gros volumes.',
    features: ['Toutes les fonctionnalités', 'Support dédié prioritaire'],
    featured: false,
    cta: 'Choisir Business',
    href: '/signup?plan=business',
  },
}

export async function getPublicPricing(): Promise<{
  plans: PublicPlan[]
  packs: CreditPack[]
  freeCredits: number
  renderCost: number
  retouchCost: number
  videoCost: number
}> {
  const [config, features] = await Promise.all([getPricingConfig(), listAiFeatures()])
  const promo = activePromo(config)
  const base: { id: PlanId; price: number; credits: number }[] = [
    { id: 'FREE', price: 0, credits: config.freeCredits },
    { id: 'ESSENTIAL', price: config.essentialPrice, credits: config.essentialCredits },
    { id: 'PRO', price: config.proPrice, credits: config.proCredits },
    { id: 'BUSINESS', price: config.businessPrice, credits: config.businessCredits },
  ]
  const plans = base.map(p => ({
    ...p,
    ...META[p.id],
    ...(promo && promo.plan === p.id ? { promoPrice: promo.discountedPrice, promoLabel: promo.label } : {}),
  }))
  const cost = (key: string) => features.find(f => f.key === key)?.creditCost ?? 1
  return {
    plans,
    packs: creditPacks(config),
    freeCredits: config.freeCredits,
    renderCost: cost('imageGeneration'),
    retouchCost: cost('imageRetouch'),
    videoCost: cost('marketingVideo'),
  }
}

export function euros(n: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n)
}

/** Price of one render on a plan, in euros (the plan's price over its credits, one render = renderCost credits). */
export function pricePerRender(plan: { price: number; credits: number }, renderCost: number): number {
  if (plan.price === 0 || plan.credits === 0) return 0
  return (plan.price / plan.credits) * renderCost
}
