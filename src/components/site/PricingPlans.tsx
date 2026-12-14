import { cn } from '@/lib/utils'
import { TrackedLink } from '@/app/[locale]/(marketing)/_components/TrackedLink'
import { euros, pricePerRender, type PublicPlan } from '@/lib/public-pricing'
import { Check } from './Section'

// The four plans side by side, as Florelis' plan cards: white cards on the cream, near-square
// corners; the featured one has an ink border, the « Notre conseil » tab and the amber button. The
// price per photo makes plans comparable at a glance.
export function PricingPlans({
  plans,
  renderCost,
  location,
  ctaPrefix = `pricing_${location}`,
}: {
  plans: PublicPlan[]
  renderCost: number
  location: string
  /** The analytics ctaId is `${ctaPrefix}_${plan}`: the pricing page keeps its historical ids. */
  ctaPrefix?: string
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {plans.map(plan => {
        const price = plan.promoPrice ?? plan.price
        const perRender = pricePerRender({ price, credits: plan.credits }, renderCost)
        const renders = Math.floor(plan.credits / renderCost)
        return (
          <div
            key={plan.id}
            className={cn(
              'relative flex flex-col rounded-card bg-as-surface p-6',
              plan.featured ? 'border-2 border-as-ink' : 'border border-as-line',
            )}
          >
            {plan.featured && (
              <span className="absolute -top-3 left-6 rounded-img bg-as-ink px-2.5 py-1 text-xs font-semibold text-as-cream">Notre conseil</span>
            )}
            <h3 className="font-display text-[28px] font-extrabold leading-none text-as-ink">{plan.name}</h3>
            <p className="mt-2 min-h-[2.75rem] text-sm leading-snug text-as-muted">{plan.pitch}</p>
            <div className="mt-5 flex flex-wrap items-baseline gap-x-2">
              {plan.promoPrice !== undefined && <span className="text-lg text-as-muted line-through">{euros(plan.price)}</span>}
              <span className="font-display text-[3rem] font-extrabold leading-none tabular-nums text-as-ink">{price === 0 ? '0 €' : euros(price)}</span>
              <span className="text-sm text-as-muted">par mois</span>
            </div>
            {plan.promoLabel && <p className="mt-1 text-xs font-semibold text-as-amber">{plan.promoLabel}</p>}
            <p className="mt-3 text-sm font-semibold text-as-ink">
              {renders} rendu{renders > 1 ? 's' : ''} par mois
              {perRender > 0 && <span className="font-normal text-as-muted">, soit {euros(Math.round(perRender * 100) / 100)} la photo</span>}
            </p>
            <ul className="mt-5 flex flex-1 flex-col gap-2.5 border-t border-as-line pt-5 text-sm text-as-ink">
              {plan.features.map(f => (
                <li key={f} className="flex gap-2.5"><Check />{f}</li>
              ))}
            </ul>
            <TrackedLink
              href={plan.href}
              ctaId={`${ctaPrefix}_${plan.id.toLowerCase()}`}
              label={plan.cta}
              location={location}
              className={cn('btn mt-6 w-full', plan.featured ? 'btn-primary' : 'btn-secondary')}
            >
              {plan.cta}
            </TrackedLink>
          </div>
        )
      })}
    </div>
  )
}
