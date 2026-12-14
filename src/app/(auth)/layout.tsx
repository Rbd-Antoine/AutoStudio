import Link from 'next/link'
import { Logo } from '@/components/site/Logo'
import { Check } from '@/components/site/Section'
import { HandArrow } from '@/components/croquis/HandArrow'
import { NOTE } from '@/components/croquis/styles'
import { hand } from '@/lib/fonts'
import { getPublicTestimonials } from '@/lib/reviews'
import { GOOGLE_SIGN_IN_ENABLED } from '@/lib/site-config'
import { GoogleSignInProvider } from '@/components/auth/GoogleSignIn'

// Sign-in, sign-up and password pages, on the site's cream paper: the form on the left, and on the
// right what the account is for, shown on a real AutoStudio render beside its original photo, with
// a hand-written caption (Florelis' Croquis pages). No invented review: a quote appears only once a
// real one has been approved.
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const testimonials = await getPublicTestimonials()
  const quote = testimonials[0]

  return (
    <div className={`${hand.variable} flex min-h-screen bg-as-cream text-as-ink`}>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-as-line px-6 lg:px-10">
          <Link href="/" aria-label="AutoStudio, accueil" className="inline-flex rounded-img">
            <Logo />
          </Link>
        </header>

        <main id="contenu" className="flex flex-1 items-center justify-center px-6 py-10 lg:px-10">
          <div className="w-full max-w-md">
            <GoogleSignInProvider enabled={GOOGLE_SIGN_IN_ENABLED}>{children}</GoogleSignInProvider>
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-as-line px-6 py-5 text-sm text-as-muted lg:px-10">
          <div>© {new Date().getFullYear()} AutoStudio</div>
          <nav aria-label="Liens utiles" className="flex items-center gap-5">
            <Link href="/legal/terms" className="hover:text-as-ink hover:underline">Conditions</Link>
            <Link href="/legal/privacy" className="hover:text-as-ink hover:underline">Confidentialité</Link>
            <Link href="/contact" className="hover:text-as-ink hover:underline">Aide</Link>
          </nav>
        </footer>
      </div>

      <aside className="hidden flex-col justify-center gap-10 border-l border-as-line bg-as-surface p-10 lg:flex lg:w-[46%] xl:w-[50%] xl:p-14">
        <div className="max-w-lg">
          <p className="font-display text-[40px] font-extrabold leading-[1] text-balance xl:text-[52px]">
            Vos photos de parc, en photos de showroom.
          </p>
          <ul className="mt-6 flex flex-col gap-2.5 text-as-muted">
            <li className="flex gap-2.5"><Check />Le décor change, la voiture reste la vôtre</li>
            <li className="flex gap-2.5"><Check />Un rendu en moins d&apos;une minute</li>
            <li className="flex gap-2.5"><Check />Rendus offerts chaque mois, sans carte bancaire</li>
          </ul>
        </div>

        <figure className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/compare/berline/showroom-nuit-md.webp"
            alt="Rendu AutoStudio d'une berline blanche dans le showroom du soir"
            width={720}
            height={540}
            className="block aspect-[4/3] w-full rounded-img object-cover"
          />
          <div className="absolute -bottom-6 left-4 w-[34%] -rotate-2 overflow-hidden rounded-img border-4 border-as-surface shadow-[0_10px_24px_-12px_rgba(21,23,26,0.55)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/compare/berline/before-md.webp" alt="La photo d'origine, prise sur un parking" width={720} height={540} className="block aspect-[4/3] w-full object-cover" />
          </div>
          <figcaption className="ml-[40%] mt-3 flex items-start gap-2 text-as-ink">
            <HandArrow dir="downLeft" className="-mt-1 h-8 w-12 shrink-0 -scale-y-100" />
            <span className={NOTE}>la même berline, photographiée sur un parking ; vrai rendu AutoStudio</span>
          </figcaption>
        </figure>

        {quote && (
          <blockquote className="max-w-lg border-l-4 border-as-action pl-4">
            <p className="leading-relaxed text-as-ink">« {quote.quote} »</p>
            <footer className={`${NOTE} mt-2 text-as-muted`}>
              {quote.name}
              {(quote.role || quote.location) && `, ${[quote.role, quote.location].filter(Boolean).join(', ')}`}
            </footer>
          </blockquote>
        )}
      </aside>
    </div>
  )
}
