import { cn } from '@/lib/utils'
import { Annotated, type Note } from '@/components/croquis/Annotated'
import { H2, H3, RULE, SOFT } from '@/components/croquis/styles'
import { comparePicture } from '@/lib/showcase'

// One render read like a plan (Florelis' annotated sketch): each disc sits on what the render of
// the citadine in the daylight showroom (public/compare/citadine/showroom-lumiere) really shows,
// placed on its 4:3 picture on 14/12/2026. Then what changes and what does not, as a table.
const NOTES: Note[] = [
  { x: 87, y: 84, label: 'Sol recréé, avec le reflet de la voiture', labelAt: [70, 95] },
  { x: 51, y: 86, label: 'Ombre de contact sous chaque roue', labelAt: [26, 95] },
  { x: 70, y: 44, label: "Carrosserie, vitres et jantes d'origine", labelAt: [60, 14] },
  { x: 18, y: 69, label: "Plaque d'origine", labelAt: [2, 86] },
]

const ROWS: [string, string][] = [
  ['Le décor : murs, vitrine, plafond', 'La voiture : carrosserie, couleur, jantes, vitres'],
  ['Le sol, sa lumière et le reflet de la voiture', 'La plaque et les inscriptions déjà présentes'],
  ["L'ombre de contact sous chaque roue", "Le cadrage et l'angle de votre photo"],
]

export function AnnotatedRender() {
  return (
    <section aria-labelledby="annote-title" className={cn('section-y', RULE)}>
      <div className="page-container">
        <div className="grid grid-cols-1 items-end gap-x-10 gap-y-4 lg:grid-cols-12">
          <h2 id="annote-title" className={cn(H2, 'lg:col-span-7')}>Le décor change. La voiture, non.</h2>
          <p className={cn('text-base md:text-lg lg:col-span-5', SOFT)}>
            Un vrai rendu, lu comme un plan&nbsp;: ce que le décor apporte, et ce qui reste exactement comme sur votre photo.
          </p>
        </div>
        <Annotated
          {...comparePicture('citadine', 'showroom-lumiere')}
          before={comparePicture('citadine', 'before')}
          alt="Rendu AutoStudio : citadine grise garée le long de la vitrine d'un showroom, sol de pierre clair"
          beforeAlt="Photo d'origine : la même citadine sur un parc d'occasion, devant un grillage"
          notes={NOTES}
          sizes="(min-width: 1280px) 1184px, calc(100vw - 40px)"
          className="mt-10"
        />
        <table className="mt-12 w-full max-w-4xl text-left text-sm md:text-base">
          <caption className={cn(H3, 'mb-3 text-left')}>Ce qui change, ce qui ne bouge pas</caption>
          <thead>
            <tr className="border-y-2 border-as-ink">
              <th scope="col" className="w-1/2 py-2 pr-4 font-semibold">Ce qui change</th>
              <th scope="col" className="py-2 font-semibold">Ce qui ne bouge pas</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([change, kept]) => (
              <tr key={change} className="border-b border-as-line align-top">
                <td className="py-2.5 pr-4">{change}</td>
                <td className="py-2.5">{kept}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
