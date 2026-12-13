import { cn } from '@/lib/utils'
import { TrackedLink } from '@/app/[locale]/(marketing)/_components/TrackedLink'
import { euros, pricePerRender, type PublicPlan } from '@/lib/public-pricing'
import { Check } from './Section'

// The four plans side by side. The featured one is lifted by its border and its filled button;
// the price per photo makes plans comparable at a glance.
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
              'relative flex flex-col rounded-xl border bg-white p-6',
              plan.featured ? 'border-ink shadow-[0_18px_40px_-24px_rgba(27,30,34,0.45)]' : 'border-[#E3E5E8]',
            )}
          >
            {plan.featured && (
              <span className="absolute -top-3 left-6 rounded-md bg-ink px-2.5 py-1 text-xs font-semibold text-white">Notre conseil</span>
            )}
            <h3 className="font-display text-2xl font-extrabold text-ink">{plan.name}</h3>
            <p className="mt-1 min-h-[2.75rem] text-sm leading-snug text-[#5B616B]">{plan.pitch}</p>
            <div className="mt-5 flex flex-wrap items-baseline gap-x-2">
              {plan.promoPrice !== undefined && <span className="text-lg text-[#8A9099] line-through">{euros(plan.price)}</span>}
              <span className="font-display text-[2.75rem] font-extrabold leading-none tabular-nums text-ink">{price === 0 ? '0 €' : euros(price)}</span>
              <span className="text-sm text-[#5B616B]">par mois</span>
            </div>
            {plan.promoLabel && <p className="mt-1 text-xs font-semibold text-[#9A5806]">{plan.promoLabel}</p>}
            <p className="mt-3 text-sm font-semibold text-ink">
              {renders} rendu{renders > 1 ? 's' : ''} par mois
              {perRender > 0 && <span className="font-normal text-[#5B616B]">, soit {euros(Math.round(perRender * 100) / 100)} la photo</span>}
            </p>
            <ul className="mt-5 flex flex-1 flex-col gap-2.5 border-t border-[#E3E5E8] pt-5 text-sm text-[#33373D]">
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
