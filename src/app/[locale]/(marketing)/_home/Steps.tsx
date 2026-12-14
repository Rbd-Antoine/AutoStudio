import { DECORS } from '@/lib/showcase'
import { fr } from '@/lib/typo'

// The real sequence of the editor, in three steps, told on one car: the lot photo, the choice of
// background, the render. The numbers are there because the order is the point.
export function Steps() {
  return (
    <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
      <Step n={1} title="Photographiez la voiture sur le parc" body="Au smartphone, de trois quarts avant, la voiture entière dans le cadre. Inutile de la déplacer ni d'attendre le beau temps.">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/compare/citadine/before-sm.webp"
          srcSet="/compare/citadine/before-md.webp 720w, /compare/citadine/before-sm.webp 1000w"
          sizes="(min-width: 768px) 30vw, calc(100vw - 32px)"
          alt="Photo d'une citadine grise prise sur un parc d'occasion, devant un grillage et un entrepôt"
          width={1000}
          height={750}
          loading="lazy"
          decoding="async"
          className="block aspect-[4/3] w-full rounded-lg object-cover"
        />
      </Step>
      <Step n={2} title="Choisissez le décor" body="Quatre décors de concession, ou une photo de votre propre showroom. Jusqu'à cinq photos par lot, toutes dans le même décor.">
        <div className="grid aspect-[4/3] grid-cols-2 gap-1.5 overflow-hidden rounded-lg">
          {DECORS.map((d, i) => (
            <div key={d.slug} className="relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/background/thumb-${d.slug}.webp`} alt="" width={480} height={360} loading="lazy" decoding="async" className="block h-full w-full object-cover" />
              <span
                className={
                  i === 1
                    ? 'absolute inset-0 ring-[3px] ring-inset ring-[#F2A93B]'
                    : 'absolute inset-0'
                }
                aria-hidden="true"
              />
              <span className="absolute bottom-1.5 left-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[0.6875rem] font-medium text-white">{d.name}</span>
            </div>
          ))}
        </div>
      </Step>
      <Step n={3} title="Téléchargez, publiez" body="Le rendu arrive en moins d'une minute, en haute définition. Téléchargez-le seul, ou tout le lot d'un coup, pour vos annonces et vos réseaux.">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/compare/citadine/studio-noir-sm.webp"
          srcSet="/compare/citadine/studio-noir-md.webp 720w, /compare/citadine/studio-noir-sm.webp 1000w, /compare/citadine/studio-noir.webp 2000w"
          sizes="(min-width: 768px) 30vw, calc(100vw - 32px)"
          alt="Rendu AutoStudio de la même citadine dans le décor studio noir"
          width={1000}
          height={750}
          loading="lazy"
          decoding="async"
          className="block aspect-[4/3] w-full rounded-lg object-cover"
        />
      </Step>
    </ol>
  )
}

function Step({ n, title, body, children }: { n: number; title: string; body: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col">
      {children}
      <div className="mt-5 flex gap-4">
        <span
          aria-hidden="true"
          className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-lg font-extrabold text-[#F2A93B]"
        >
          {n}
        </span>
        <div>
          <h3 className="text-lg font-bold text-ink">
            <span className="sr-only">Étape {n} : </span>
            {title}
          </h3>
          <p className="mt-1.5 leading-relaxed text-[#4A4F57]">{fr(body)}</p>
        </div>
      </div>
    </li>
  )
}
