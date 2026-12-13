'use client'

import RouteLink from 'next/link'
import { Link } from '@/i18n/routing'
import { useConsent } from '@/components/consent/ConsentProvider'
import { Logo } from './Logo'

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
    title: 'Entreprise',
    links: [
      { href: '/about', label: 'À propos' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Informations légales',
    links: [
      { href: '/legal/terms', label: 'Conditions générales' },
      { href: '/legal/privacy', label: 'Confidentialité' },
      { href: '/legal/cookies', label: 'Cookies' },
      { href: '/legal/mentions', label: 'Mentions légales' },
      { href: '/legal/dpa', label: 'Sous-traitance (DPA)' },
    ],
  },
] as const

export function SiteFooter() {
  const { openBanner } = useConsent()
  const linkClass = 'relative inline-block py-1.5 text-sm text-[#4A4F57] transition-colors hover:text-ink'

  return (
    <footer id="site-footer" className="border-t border-[#E3E5E8] bg-atelier">
      <div className="page-container grid gap-10 py-14 lg:grid-cols-[1.2fr_3fr]">
        <div>
          <Link href="/" aria-label="AutoStudio, accueil" className="inline-flex">
            <Logo />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#4A4F57]">
            Des photos de showroom pour tout votre stock, à partir des photos prises sur votre parc.
          </p>
          <RouteLink href="/signup" className="btn btn-primary mt-6">Essayer gratuitement</RouteLink>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLUMNS.map(col => (
            <div key={col.title}>
              <h2 className="text-sm font-semibold text-ink">{col.title}</h2>
              <ul className="mt-3 flex flex-col">
                {col.links.map(l => (
                  <li key={l.href}><Link href={l.href} className={linkClass}>{l.label}</Link></li>
                ))}
                {col.title === 'Informations légales' && (
                  <li>
                    <button type="button" onClick={openBanner} className={`${linkClass} text-left`}>Gérer les cookies</button>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-[#E3E5E8]">
        <div className="page-container flex flex-col gap-2 py-5 text-xs text-[#5B616B] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AutoStudio. Tous droits réservés.</p>
          <p>Vos photos ne servent jamais à entraîner une IA.</p>
        </div>
      </div>
    </footer>
  )
}
