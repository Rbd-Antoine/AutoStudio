import { TrackedLink } from '@/app/[locale]/(marketing)/_components/TrackedLink'
import { fr } from '@/lib/typo'

// The closing call to action of a page, in the dark showroom: one promise, one button.
export function CtaBand({
  title = 'Votre prochaine annonce, en showroom.',
  body,
  location,
}: {
  title?: string
  body: string
  location: string
}) {
  return (
    <section aria-labelledby={`cta-${location}`} className="bg-showroom py-16 text-white sm:py-20">
      <div className="page-container flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="light-bar" aria-hidden="true" />
          <h2 id={`cta-${location}`} className="font-display mt-5 text-[clamp(2rem,4.4vw,3.5rem)] font-extrabold leading-[0.98]">
            {title}
          </h2>
          <p className="mt-4 text-lg text-[#C9CDD3]">{fr(body)}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <TrackedLink href="/signup" ctaId={`${location}_signup`} label="Essayer gratuitement" location={location} className="btn btn-primary btn-lg">
            Essayer gratuitement
          </TrackedLink>
          <TrackedLink href="/contact" ctaId={`${location}_contact`} label="Nous écrire" location={location} className="btn btn-ghost-light btn-lg">
            Nous écrire
          </TrackedLink>
        </div>
      </div>
    </section>
  )
}
