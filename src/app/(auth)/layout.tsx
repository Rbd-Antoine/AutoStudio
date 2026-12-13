import Link from 'next/link'
import { Logo } from '@/components/site/Logo'
import { Check } from '@/components/site/Section'
import { getPublicTestimonials } from '@/lib/reviews'
import { GOOGLE_SIGN_IN_ENABLED } from '@/lib/site-config'
import { GoogleSignInProvider } from '@/components/auth/GoogleSignIn'

// Sign-in, sign-up and password pages: the form on the left, and on the right what the account
// is for, shown on a real AutoStudio render with its original photo (no invented review: a quote
// appears only once a real one has been approved).
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const testimonials = await getPublicTestimonials()
  const quote = testimonials[0]

  return (
    <div className="flex min-h-screen bg-white text-ink">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-[#E3E5E8] px-6 lg:px-10">
          <Link href="/" aria-label="AutoStudio, accueil" className="inline-flex">
            <Logo />
          </Link>
        </header>

        <main id="contenu" className="flex flex-1 items-center justify-center px-6 py-10 lg:px-10">
          <div className="w-full max-w-md">
            <GoogleSignInProvider enabled={GOOGLE_SIGN_IN_ENABLED}>{children}</GoogleSignInProvider>
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E5E8] px-6 py-5 text-sm text-[#5B616B] lg:px-10">
          <div>© {new Date().getFullYear()} AutoStudio</div>
          <nav aria-label="Liens utiles" className="flex items-center gap-5">
            <Link href="/legal/terms" className="hover:text-ink hover:underline">Conditions</Link>
            <Link href="/legal/privacy" className="hover:text-ink hover:underline">Confidentialité</Link>
            <Link href="/contact" className="hover:text-ink hover:underline">Aide</Link>
          </nav>
        </footer>
      </div>

      <aside className="relative hidden flex-col justify-center gap-10 overflow-hidden bg-showroom p-10 text-white lg:flex lg:w-[46%] xl:w-[50%] xl:p-14">
        <div className="max-w-lg">
          <span className="light-bar" aria-hidden="true" />
          <p className="font-display mt-5 text-[2.5rem] font-extrabold leading-[1.0]">Vos photos de parc, en photos de showroom.</p>
          <ul className="mt-6 flex flex-col gap-2.5 text-[#C9CDD3]">
            <li className="flex gap-2.5"><Check />Le décor change, la voiture reste la vôtre</li>
            <li className="flex gap-2.5"><Check />Un rendu en moins d&apos;une minute</li>
            <li className="flex gap-2.5"><Check />Rendus offerts chaque mois, sans carte bancaire</li>
          </ul>
        </div>

        <figure>
          <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/compare/berline/showroom-nuit-sm.webp"
            alt="Rendu AutoStudio d'une berline blanche dans le showroom du soir"
            width={1000}
            height={750}
            className="block aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-showroom-line"
          />
          <div className="absolute bottom-3 left-3 w-[32%] overflow-hidden rounded-md shadow-[0_8px_24px_-8px_rgba(0,0,0,0.7)] ring-2 ring-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/compare/berline/before-md.webp" alt="La photo d'origine, prise sur un parking" width={600} height={450} className="block aspect-[4/3] w-full object-cover" />
            <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[0.6875rem] font-semibold">Avant</span>
          </div>
          </div>
          <figcaption className="mt-3 text-sm text-[#9AA0A8]">Vrai rendu AutoStudio d&apos;une photo d&apos;exemple.</figcaption>
        </figure>

        {quote && (
          <blockquote className="max-w-lg border-l-4 border-[#F2A93B] pl-4">
            <p className="leading-relaxed text-[#E4E6E8]">« {quote.quote} »</p>
            <footer className="mt-2 text-sm text-[#9AA0A8]">
              {quote.name}
              {(quote.role || quote.location) && `, ${[quote.role, quote.location].filter(Boolean).join(', ')}`}
            </footer>
          </blockquote>
        )}
      </aside>
    </div>
  )
}
