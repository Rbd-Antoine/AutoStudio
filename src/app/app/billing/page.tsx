'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Check, ExternalLink, Plus, Lock, Zap, X, ArrowUpRight, Clock, ShieldCheck, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { trackEvent } from '@/lib/meta'
import { announceCredits } from '@/lib/credits-events'

// French price format ("39 €", "0,30 €"). public-pricing's euros() reads the database, so it
// can't be imported in this client page.
function eur(n: number): string {
  // Both bounds: a maximum alone below the currency's default 2 throws a RangeError on engines
  // older than ES2023's NumberFormat v3 (Safari before 15.4).
  const digits = n % 1 === 0 ? 0 : 2
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)
}

interface PricingPlan {
  id: 'FREE' | 'ESSENTIAL' | 'PRO' | 'BUSINESS'
  label: string
  price: number
  credits: number
}

interface CreditPack {
  id: 'pack1' | 'pack2' | 'pack3'
  credits: number
  price: number
}

interface Promo {
  label: string
  plan: string
  originalPrice: number
  discountedPrice: number
  code: string
  endDate: string
}

interface PricingData {
  plans: PricingPlan[]
  packs: CreditPack[]
  promo: Promo | null
}

// A short, reassuring reason to pick each paid plan — this page is a purchase decision point,
// bare credit numbers alone don't sell it. Kept local rather than importing the marketing
// site's PLAN_META to keep the app section's copy independent of the marketing pages'.
const PLAN_PITCH: Record<string, string> = {
  ESSENTIAL: 'Pour les garages qui publient des annonces chaque semaine.',
  PRO:       'Pour les équipes qui produisent des rendus au quotidien, sans compter.',
  BUSINESS:  'Volume et support dédié pour les groupes multi-sites.',
}

interface WorkspaceInfo {
  workspaceId: string
  workspaceName: string
  plan: string
  monthlyCredits: number
  bonusCredits: number
  subscriptionStatus: string
  renewalDate: string | null
  cancelAtPeriodEnd: boolean
  hasBillingAccount: boolean
}

interface CreditTx {
  id: string
  delta: number
  balanceAfter: number
  reason: string
  featureKey: string | null
  notes: string | null
  createdAt: string
}

const REASON_LABEL: Record<string, string> = {
  MONTHLY_GRANT: 'Crédit mensuel',
  MONTHLY_RESET: 'Renouvellement mensuel',
  PURCHASE: 'Achat',
  PACK_PURCHASE: 'Achat de pack',
  ENHANCEMENT: 'Génération IA',
  REFUND: 'Remboursement',
  ADJUSTMENT: 'Ajustement',
}

export default function BillingPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [showTopUp, setShowTopUp]         = useState(false)
  const [workspace, setWorkspace]         = useState<WorkspaceInfo | null>(null)
  const [pricing, setPricing]             = useState<PricingData | null>(null)
  const [history, setHistory]             = useState<CreditTx[]>([])
  const [portalLoading, setPortalLoading] = useState(false)
  const [portalError, setPortalError]     = useState<string | null>(null)
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null)
  const [checkoutError, setCheckoutError]     = useState<string | null>(null)
  const [cancelLoading, setCancelLoading]     = useState(false)
  const [cancelError, setCancelError]         = useState<string | null>(null)

  const plan             = workspace?.plan ?? 'FREE'
  const monthlyCredits   = workspace?.monthlyCredits ?? 0
  const bonusCredits     = workspace?.bonusCredits ?? 0
  const totalCredits     = monthlyCredits + bonusCredits
  const currentPlanMeta  = pricing?.plans.find(p => p.id === plan)
  const monthlyAllotment = currentPlanMeta?.credits ?? 0
  const pct = monthlyAllotment > 0 ? (monthlyCredits / monthlyAllotment) * 100 : 0

  useEffect(() => {
    Promise.all([
      fetch('/api/me').then(r => r.json()),
      fetch('/api/pricing').then(r => r.json()),
    ]).then(([d, pricingData]) => {
      // Billing is fully gated behind email verification — a user who used their one free
      // unverified generation can browse the rest of the app, but not pay or see invoices.
      if (!d.emailVerified) {
        router.replace('/check-email')
        return
      }
      setWorkspace({
        workspaceId:        d.workspaceId,
        workspaceName:      d.workspaceName,
        plan:               d.plan ?? 'FREE',
        monthlyCredits:     d.monthlyCredits ?? 0,
        bonusCredits:       d.bonusCredits ?? 0,
        subscriptionStatus: d.subscriptionStatus ?? 'active',
        renewalDate:        d.renewalDate ?? null,
        cancelAtPeriodEnd:  !!d.cancelAtPeriodEnd,
        hasBillingAccount:  !!d.hasBillingAccount,
      })
      setPricing(pricingData)
    }).catch(() => {})
  }, [router])

  useEffect(() => {
    if (!workspace?.workspaceId) return
    fetch(`/api/billing/history?workspaceId=${workspace.workspaceId}`)
      .then(r => r.json())
      .then(d => setHistory(d.transactions ?? []))
      .catch(() => {})
  }, [workspace?.workspaceId])

  // Landing here from a mid-cycle "recharge" link (the credits card's own "+ Recharger"
  // button, or an old already-sent email) opens straight into the one-time credit-pack
  // purchase flow.
  useEffect(() => {
    if (searchParams.get('topup') === '1') setShowTopUp(true)
  }, [searchParams])

  // Landing here from an "out of credits" moment (editor, retouch, kit marketing) instead
  // scrolls to the subscription plans — a FREE user with 0 credits gets more value from
  // subscribing to Essentiel than from a one-time top-up.
  const plansRef = useRef<HTMLDivElement>(null)
  const cameFromUpgrade = searchParams.get('upgrade') === '1'
  useEffect(() => {
    if (cameFromUpgrade && pricing) {
      plansRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [cameFromUpgrade, pricing])

  // Back from Stripe Checkout. First the safety net: /api/billing/fulfill grants what was paid
  // for if the webhook has not (yet) — the customer never depends on the webhook having worked —
  // and the page shows the new plan and credits at once. Then the Meta Purchase event, once per
  // session (real amount pulled from the completed Checkout session), so a refresh of this same
  // URL never double-counts the same purchase.
  useEffect(() => {
    if (searchParams.get('checkout') !== 'success') return
    const sessionId = searchParams.get('session_id')
    if (!sessionId) return

    const fulfil = fetch('/api/billing/fulfill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!d?.workspaceId) return
        announceCredits((d.monthlyCredits ?? 0) + (d.bonusCredits ?? 0))
        setWorkspace(prev => prev && prev.workspaceId === d.workspaceId ? {
          ...prev,
          plan: d.plan ?? prev.plan,
          monthlyCredits: d.monthlyCredits,
          bonusCredits: d.bonusCredits,
          subscriptionStatus: d.subscriptionStatus ?? prev.subscriptionStatus,
          renewalDate: d.renewalDate ?? prev.renewalDate,
        } : prev)
      })
      .catch(() => {})

    const trackedKey = `meta_purchase_tracked_${sessionId}`
    const track = sessionStorage.getItem(trackedKey)
      ? Promise.resolve()
      : fetch(`/api/billing/checkout-session?session_id=${sessionId}`)
          .then(r => r.json())
          .then(d => {
            if (!d.paid) return
            sessionStorage.setItem(trackedKey, '1')
            trackEvent('Purchase', {
              eventId: sessionId,
              value: d.value,
              currency: d.currency ?? 'EUR',
              email: d.email ?? undefined,
            })
          })
          .catch(() => {})

    Promise.all([fulfil, track]).finally(() => router.replace('/app/billing'))
  }, [searchParams, router])

  // Cancels at the end of the paid period, or undoes it — from the app, whatever the Stripe
  // portal's configuration allows.
  const toggleCancellation = useCallback(async () => {
    if (!workspace?.workspaceId || cancelLoading) return
    const resume = workspace.cancelAtPeriodEnd
    if (!resume && !window.confirm('Annuler votre abonnement ? Vous gardez votre plan et vos crédits jusqu’à la fin de la période payée.')) return
    setCancelLoading(true)
    setCancelError(null)
    try {
      const res = await fetch('/api/billing/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceId: workspace.workspaceId, resume }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d.message ?? d.error ?? 'Une erreur est survenue.')
      setWorkspace(prev => prev ? { ...prev, cancelAtPeriodEnd: !!d.cancelAtPeriodEnd, renewalDate: d.renewalDate ?? prev.renewalDate } : prev)
    } catch (e) {
      setCancelError(e instanceof Error ? e.message : 'Une erreur est survenue.')
    } finally {
      setCancelLoading(false)
    }
  }, [workspace, cancelLoading])

  // On the free plan the main button leads to the plans on this page: that is what such a
  // dealer came for, and the Stripe portal of a workspace that never paid would only answer
  // "no billing history". One that paid once (a pack, or a plan since cancelled) keeps a
  // separate way to its invoices (hasBillingAccount).
  const showPlans = useCallback(() => {
    const plans = document.getElementById('changer-de-plan')
    plans?.scrollIntoView({ block: 'start' })
    plans?.focus({ preventScroll: true })
  }, [])

  const openPortal = useCallback(async () => {
    if (!workspace?.workspaceId || portalLoading) return
    setPortalLoading(true)
    setPortalError(null)
    try {
      const res = await fetch('/api/billing/portal', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ workspaceId: workspace.workspaceId }),
      })
      const { url, error } = await res.json().catch(() => ({}))
      if (!res.ok || !url) throw new Error(error)
      window.location.href = url
    } catch (e) {
      console.error('[billing] portal error:', e)
      setPortalError('Le portail de facturation est momentanément indisponible. Réessayez dans un instant.')
    } finally {
      setPortalLoading(false)
    }
  }, [workspace, portalLoading])

  const startCheckout = useCallback(async (body: { plan?: string; pack?: string }) => {
    if (!workspace?.workspaceId) return
    const key = body.plan ?? body.pack ?? ''
    setCheckoutLoading(key)
    setCheckoutError(null)

    // Fires before the checkout redirect — the only mid-funnel Meta signal that exists
    // today (PostHog's CHECKOUT_STARTED already covers this server-side, but Meta had
    // nothing between signup and a completed Purchase, which starves ad optimization).
    const price = body.plan
      ? pricing?.plans.find(p => p.id === body.plan)?.price
      : pricing?.packs.find(p => p.id === body.pack)?.price
    trackEvent('InitiateCheckout', { value: price, currency: 'EUR' })

    try {
      const res = await fetch('/api/billing/checkout', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...body, workspaceId: workspace.workspaceId }),
      })
      // A caught-elsewhere real bug this session: an unhandled server exception (e.g. Stripe
      // misconfigured) returns a non-JSON body, and res.json() throwing was previously
      // swallowed silently here — the button just stopped spinning with zero explanation.
      const { url, error, message } = await res.json().catch(() => {
        throw new Error('Le paiement est temporairement indisponible. Réessayez dans un instant.')
      })
      // `message` is the sentence meant for the dealer; `error` can be a code such as
      // "email_not_verified", which must never reach the screen as is.
      if (!res.ok) throw new Error(message ?? (error?.includes(' ') ? error : null) ?? 'Le paiement a échoué. Réessayez.')
      window.location.href = url
    } catch (e) {
      setCheckoutError(e instanceof Error ? e.message : 'Le paiement a échoué. Réessayez.')
      console.error('[billing] checkout error:', e)
      setCheckoutLoading(null)
    }
  }, [workspace, pricing])

  const renewalDateLabel = workspace?.renewalDate
    ? new Date(workspace.renewalDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  return (
    <div className="pb-24 lg:pb-12 bg-offwhite min-h-screen">
      {/* Header */}
      <section className="border-b border-accent-100 bg-gradient-to-b from-accent-50 to-transparent">
        <div className="px-6 lg:px-10 py-8 lg:py-10 max-w-[1480px]">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.16em] uppercase text-accent-600/80 mb-2">
                Abonnement &amp; facturation
              </div>
              <h1 className="font-display font-bold tracking-tight text-[clamp(1.9rem,4vw,2.6rem)] leading-[1.1] text-charcoal">
                Plan {currentPlanMeta?.label ?? plan}
              </h1>
              <p className="text-charcoal/45 mt-2 text-[15px]">
                {workspace ? `${totalCredits.toLocaleString('fr-FR')} crédits disponibles` : 'Chargement…'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={plan === 'FREE' ? showPlans : openPortal}
                disabled={portalLoading || !workspace}
                className="rounded-xl bg-accent-500 hover:bg-accent-600 disabled:opacity-50 text-white px-5 py-2.5 font-semibold text-sm transition-colors"
              >
                {portalLoading ? 'Ouverture…' : plan === 'FREE' ? 'Choisir un plan' : 'Gérer mon plan'}
              </button>
            </div>
          </div>
          {portalError && (
            <p role="alert" className="mt-3 text-sm text-rose-600 md:text-right">{portalError}</p>
          )}
        </div>
      </section>

      <section className="px-6 lg:px-10 py-8 max-w-[1480px] space-y-8">
        <div className="grid lg:grid-cols-2 gap-4 max-w-2xl">

          {/* Plan card */}
          <div className="rounded-2xl border border-accent-100 bg-white shadow-sm p-6">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-widest text-charcoal/40 mb-1">Plan actuel</div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-bold text-2xl text-charcoal">
                    {currentPlanMeta?.label ?? plan}
                  </span>
                  {!!currentPlanMeta?.price && (
                    <span className="text-charcoal/40 text-sm">{eur(currentPlanMeta.price)}/mois</span>
                  )}
                </div>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded">
                {plan === 'FREE' ? 'Gratuit' : workspace?.subscriptionStatus === 'active' ? 'Actif' : workspace?.subscriptionStatus}
              </span>
            </div>

            <ul className="space-y-2 mb-5">
              <li className="flex items-center gap-2 text-sm text-charcoal/65">
                <Check className="w-3.5 h-3.5 text-accent-500 flex-shrink-0" strokeWidth={2.5} />
                {(currentPlanMeta?.credits ?? 0).toLocaleString('fr-FR')} crédit{(currentPlanMeta?.credits ?? 0) === 1 ? '' : 's'} / mois
              </li>
              {renewalDateLabel && (
                <li className="flex items-center gap-2 text-sm text-charcoal/65">
                  <Clock className="w-3.5 h-3.5 text-accent-500 flex-shrink-0" strokeWidth={2} />
                  {workspace?.cancelAtPeriodEnd && plan !== 'FREE'
                    ? `Se termine le ${renewalDateLabel}, puis passage au plan gratuit`
                    : `Renouvellement le ${renewalDateLabel}`}
                </li>
              )}
            </ul>

            <div className="pt-4 border-t border-accent-100 flex flex-wrap items-center justify-between gap-3">
              {plan === 'FREE' ? (
                <>
                  <button
                    onClick={showPlans}
                    disabled={!workspace}
                    className="hit-area relative text-accent-600 hover:text-accent-700 disabled:opacity-50 inline-flex items-center gap-1 text-sm font-medium"
                  >
                    Voir les plans
                  </button>
                  {workspace?.hasBillingAccount && (
                    <button
                      onClick={openPortal}
                      disabled={portalLoading}
                      className="hit-area relative text-charcoal/60 hover:text-charcoal disabled:opacity-50 inline-flex items-center gap-1 text-sm font-medium"
                    >
                      Factures et paiements
                      <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={openPortal}
                  disabled={portalLoading || !workspace}
                  className="hit-area relative text-accent-600 hover:text-accent-700 disabled:opacity-50 inline-flex items-center gap-1 text-sm font-medium"
                >
                  Gérer mon plan
                  <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
                </button>
              )}
              {plan !== 'FREE' && plan !== 'UNLIMITED' && (
                <button
                  onClick={toggleCancellation}
                  disabled={cancelLoading || !workspace}
                  className="text-charcoal/50 hover:text-charcoal/80 disabled:opacity-50 text-sm underline underline-offset-2"
                >
                  {cancelLoading ? '…' : workspace?.cancelAtPeriodEnd ? 'Reprendre l’abonnement' : 'Annuler l’abonnement'}
                </button>
              )}
            </div>
            {cancelError && <p className="mt-2 text-sm text-red-600">{cancelError}</p>}
          </div>

          {/* Credits card */}
          <div className="rounded-2xl border border-accent-100 bg-white shadow-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-widest text-charcoal/40 mb-1">Crédits mensuels</div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-bold text-2xl tabular-nums text-charcoal">
                    {monthlyCredits.toLocaleString('fr-FR')}
                  </span>
                  <span className="text-charcoal/40 text-sm tabular-nums">
                    / {monthlyAllotment.toLocaleString('fr-FR')}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowTopUp(true)}
                disabled={!workspace}
                className="rounded-lg bg-accent-500 hover:bg-accent-600 disabled:opacity-50 text-white px-3 py-2.5 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3 h-3" strokeWidth={2.5} />
                Recharger
              </button>
            </div>

            <div className="space-y-1.5 mb-4">
              <div className="h-2 bg-accent-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent-500 to-accent-400 rounded-full transition-all"
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-charcoal/45">
                <span><span className="tabular-nums text-charcoal/70">{Math.min(100, Math.round(pct))} %</span> restants</span>
                <span>Expirent en fin de cycle</span>
              </div>
            </div>

            <div className="pt-3 border-t border-accent-100 flex items-center justify-between">
              <div className="text-xs text-charcoal/45">Crédits achetés (n&apos;expirent jamais)</div>
              <div className="font-display font-bold text-charcoal tabular-nums">{bonusCredits.toLocaleString('fr-FR')}</div>
            </div>
          </div>

        </div>

        {/* Plans grid */}
        {pricing && (
          <div ref={plansRef}>
            {cameFromUpgrade && (
              <div className="rounded-2xl border border-accent-200 bg-accent-50 px-5 py-4 mb-4 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-accent-600 shrink-0 mt-0.5" strokeWidth={1.75} />
                <p className="text-sm text-accent-800">
                  Vous avez utilisé tous vos crédits ce mois-ci — abonnez-vous pour continuer à générer des rendus.
                </p>
              </div>
            )}
            <h2 id="changer-de-plan" tabIndex={-1} className="font-display font-bold text-lg text-charcoal mb-3 outline-none">Changer de plan</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
              {pricing.plans.map((p) => {
                const isCurrent = p.id === plan
                const isPromo = pricing.promo && pricing.promo.plan === p.id
                // Recommended defaults to Essentiel; a live promo on a different plan takes
                // over that visual slot instead, so there's still exactly one emphasized card,
                // not two competing for attention.
                const isFeatured = isPromo || (p.id === 'ESSENTIAL' && !pricing.promo)
                return (
                  <div
                    key={p.id}
                    className={cn(
                      'relative rounded-2xl border p-5 flex flex-col transition-all',
                      isCurrent ? 'border-accent-400 bg-accent-50'
                        : isFeatured ? 'border-accent-300 bg-white shadow-card ring-1 ring-accent-200'
                        : 'border-accent-100 bg-white',
                    )}
                  >
                    {isFeatured && !isCurrent && (
                      <span className={cn(
                        'absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-white text-[11px] font-bold whitespace-nowrap flex items-center gap-1',
                        isPromo ? 'bg-rose-500' : 'bg-accent-500',
                      )}>
                        {isPromo ? <Sparkles className="w-3 h-3" /> : null}
                        {isPromo ? pricing.promo!.label : 'Notre conseil'}
                      </span>
                    )}
                    <div className="font-display font-bold text-charcoal mb-1">{p.label}</div>
                    <div className="flex items-baseline gap-1.5 mb-1 flex-wrap">
                      {isPromo && (
                        <span className="text-sm line-through text-charcoal/30">{eur(pricing.promo!.originalPrice)}</span>
                      )}
                      <span className="text-2xl font-display font-bold text-charcoal">
                        {isPromo ? eur(pricing.promo!.discountedPrice) : p.price > 0 ? eur(p.price) : 'Gratuit'}
                      </span>
                      {p.price > 0 && <span className="text-xs text-charcoal/40 font-normal">/mois</span>}
                    </div>
                    <div className="text-xs text-charcoal/50 mb-3">
                      {p.credits.toLocaleString('fr-FR')} crédit{p.credits === 1 ? '' : 's'} / mois
                    </div>
                    {PLAN_PITCH[p.id] && (
                      <p className="text-xs text-charcoal/45 leading-relaxed mb-4">{PLAN_PITCH[p.id]}</p>
                    )}
                    <div className="mt-auto">
                      {isCurrent ? (
                        <span className="block text-center text-xs font-semibold uppercase tracking-wide text-accent-600 py-2">
                          Plan actuel
                        </span>
                      ) : p.id === 'FREE' ? (
                        <button
                          onClick={openPortal}
                          className="w-full rounded-lg border border-accent-200 hover:bg-charcoal/[0.04] text-charcoal/70 text-sm font-semibold py-2 transition-colors"
                        >
                          Rétrograder
                        </button>
                      ) : (
                        <button
                          onClick={() => startCheckout({ plan: p.id })}
                          disabled={checkoutLoading === p.id}
                          className={cn(
                            'w-full rounded-lg disabled:opacity-50 text-sm font-semibold py-2.5 flex items-center justify-center gap-1.5 transition-all',
                            isFeatured
                              ? 'bg-accent-500 hover:bg-accent-600 text-white shadow-accent-sm hover:shadow-accent-md'
                              : 'border border-charcoal/[0.12] hover:border-accent-400 text-charcoal/70 hover:text-accent-600',
                          )}
                        >
                          {checkoutLoading === p.id ? 'Redirection…' : <>Passer à {p.label} <ArrowUpRight className="w-3.5 h-3.5" /></>}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            {checkoutError && (
              <p role="alert" className="text-center text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-4 py-2.5 mt-4 max-w-md mx-auto">
                {checkoutError}
              </p>
            )}
            <p className="flex items-center justify-center gap-1.5 text-xs text-charcoal/35 mt-4">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              Paiement sécurisé par Stripe · Résiliable à tout moment, sans engagement
            </p>
          </div>
        )}

        {/* Credit history */}
        {history.length > 0 && (
          <div>
            <h2 className="font-display font-bold text-lg text-charcoal mb-3">Historique des crédits</h2>
            <div className="rounded-2xl border border-accent-100 bg-white shadow-sm overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <tbody>
                  {history.map((tx) => (
                    <tr key={tx.id} className="border-b border-accent-50 last:border-0">
                      <td className="px-4 py-3 text-charcoal/60">
                        {new Date(tx.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3 text-charcoal/70">
                        {REASON_LABEL[tx.reason] ?? tx.reason}
                        {tx.featureKey && <span className="text-charcoal/40"> · {tx.featureKey}</span>}
                      </td>
                      <td className={cn('px-4 py-3 text-right font-semibold tabular-nums', tx.delta >= 0 ? 'text-emerald-600' : 'text-charcoal/70')}>
                        {tx.delta >= 0 ? '+' : ''}{tx.delta}
                      </td>
                      <td className="px-4 py-3 text-right text-charcoal/40 tabular-nums">{tx.balanceAfter}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {showTopUp && pricing && (
        <TopUpModal
          workspaceId={workspace?.workspaceId ?? ''}
          packs={pricing.packs}
          onClose={() => setShowTopUp(false)}
          onCheckout={startCheckout}
          loading={checkoutLoading}
          error={checkoutError}
        />
      )}
    </div>
  )
}

function TopUpModal({
  workspaceId, packs, onClose, onCheckout, loading, error,
}: {
  workspaceId: string
  packs: CreditPack[]
  onClose: () => void
  error: string | null
  onCheckout: (body: { pack: string }) => void
  loading: string | null
}) {
  const [selected, setSelected] = useState(packs[1]?.id ?? packs[0].id)
  const pack = packs.find((p) => p.id === selected)!
  const perCredit = pack.price / pack.credits

  return (
    <>
      <div className="fixed inset-0 z-40 bg-charcoal/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white border border-accent-100 rounded-2xl w-full max-w-xl p-6 pointer-events-auto shadow-card">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h3 className="font-display font-semibold text-lg text-charcoal">Recharger des crédits</h3>
              <p className="text-sm text-charcoal/45 mt-0.5">
                Les achats ponctuels n&apos;expirent jamais.
              </p>
            </div>
            <button onClick={onClose} className="p-1 rounded hover:bg-accent-50 text-charcoal/40">
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {packs.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={cn(
                  'relative rounded-xl border p-4 text-left transition-colors',
                  selected === p.id
                    ? 'border-accent-400 bg-accent-50'
                    : 'border-accent-100 bg-white hover:bg-charcoal/[0.04]',
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Zap className="w-4 h-4 text-accent-500" strokeWidth={2} />
                  <span className="font-display font-bold text-lg tabular-nums text-charcoal">{p.credits.toLocaleString('fr-FR')}</span>
                </div>
                <span className="tabular-nums font-semibold text-charcoal">{eur(p.price)}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-accent-100 bg-offwhite p-4 space-y-2 text-sm">
            <div className="flex justify-between text-charcoal/60"><span>Crédits</span><span className="tabular-nums text-charcoal">{pack.credits.toLocaleString('fr-FR')}</span></div>
            <div className="flex justify-between text-charcoal/60"><span>Prix</span><span className="tabular-nums text-charcoal">{eur(pack.price)}</span></div>
            <div className="flex justify-between text-charcoal/60"><span>Prix / crédit</span><span className="tabular-nums text-charcoal">{eur(Math.round(perCredit * 100) / 100)}</span></div>
          </div>

          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-3.5 py-2.5 mt-4">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 mt-5">
            <p className="hidden sm:flex items-center gap-1.5 text-xs text-charcoal/35">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              Paiement sécurisé par Stripe
            </p>
            <div className="flex gap-2 ml-auto">
              <button onClick={onClose} className="rounded-lg border border-accent-200 bg-white hover:bg-charcoal/[0.04] px-3.5 py-2 text-sm text-charcoal/60">
                Annuler
              </button>
              <button
                onClick={() => onCheckout({ pack: pack.id })}
                disabled={loading === pack.id || !workspaceId}
                className="rounded-lg bg-accent-500 hover:bg-accent-600 disabled:opacity-60 text-white px-4 py-2 text-sm font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" strokeWidth={2} />
                {loading === pack.id ? 'Redirection…' : `Payer ${eur(pack.price)}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
