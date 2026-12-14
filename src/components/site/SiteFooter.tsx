'use client'

import RouteLink from 'next/link'
import { Link } from '@/i18n/routing'
import { useConsent } from '@/components/consent/ConsentProvider'
import { trackEvent, ANALYTICS_EVENTS } from '@/lib/analytics/client'
import { Logo } from './Logo'

// The ink footer of Florelis' chart: the brand and the trial button, then four columns of links
// to pages that exist. Column titles are h2 for the outline, in the headings' condensed lettering.
const COLUMNS = [
  {
    title: 'Produit',
    links: [
      { href: '/#exemples', label: 'Exemples' },
      { href: '/features', label: 'Fonctionnalités' },
      { href: '/pricing', label: 'Tarifs' },
      { href: '/guide', label: "Guide d'utilisation" },
      { href: '/changelog', label: 'Nouveautés' },
    ],
  },
  {
    title: 'Ressources',
    links: [
      { href: '/guides', label: 'Guides photo' },
      { href: '/blog', label: 'Blog' },
      { href: '/help', label: 'Aide' },
      { href: '/book-a-demo', label: 'Réserver une démo' },
    ],
  },
  {
    title: 'Société',
    links: [
      { href: '/about', label: 'À propos' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Légal',
    links: [
      { href: '/legal/terms', label: 'Conditions générales' },
      { href: '/legal/privacy', label: 'Confidentialité' },
      { href: '/legal/cookies', label: 'Cookies' },
      { href: '/legal/mentions', label: 'Mentions légales' },
      { href: '/legal/dpa', label: 'Sous-traitance (DPA)' },
    ],
  },
] as const

// Cream at 70 % on ink: 8.1:1.
const LINK = 'relative inline-block py-1.5 text-sm text-as-cream/70 transition-colors hover:text-as-cream'

export function SiteFooter() {
  const { openBanner } = useConsent()

  return (
    <footer id="site-footer" className="on-ink bg-as-ink text-as-cream">
      <div className="page-container grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-8">
        <div>
          <Link href="/" aria-label="AutoStudio, accueil" className="inline-flex rounded-img">
            <Logo tone="light" />
          </Link>
          <p className="mt-4 max-w-[260px] text-sm leading-relaxed text-as-cream/70">
            Des photos de showroom pour tout votre stock, à partir des photos prises sur votre parc.
          </p>
          <RouteLink
            href="/signup"
            onClick={() => trackEvent(ANALYTICS_EVENTS.CTA_CLICKED, { ctaId: 'footer', label: 'Essayer gratuitement', location: 'footer' })}
            className="btn btn-primary mt-6"
          >
            Essayer gratuitement
          </RouteLink>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
          {COLUMNS.map(col => (
            <div key={col.title}>
              <h2 className="font-display text-xl font-extrabold text-as-cream">{col.title}</h2>
              <ul className="mt-3 flex flex-col">
                {col.links.map(l => (
                  <li key={l.href}><Link href={l.href} className={LINK}>{l.label}</Link></li>
                ))}
                {col.title === 'Légal' && (
                  <li>
                    <button type="button" onClick={openBanner} className={`${LINK} text-left`}>Gérer les cookies</button>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-as-cream/10">
        <div className="page-container flex flex-col gap-2 py-5 text-xs text-as-cream/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AutoStudio. Tous droits réservés.</p>
          <p>Vos photos ne servent jamais à entraîner une IA.</p>
        </div>
      </div>
    </footer>
  )
}
