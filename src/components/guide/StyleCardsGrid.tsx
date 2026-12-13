import Image from 'next/image'
import { CAR_STYLES } from '@/lib/carStyles'

const AUDIENCE: Record<string, string> = {
  'showroom-lumiere': 'Tout le stock : lumineux, rassurant, l’image d’une vraie concession',
  'studio-noir':      'Sportives, premium et réseaux sociaux : la carrosserie dessinée par la lumière',
  'studio-blanc':     'Annonces façon catalogue : fond neutre, le véhicule au centre',
  'showroom-nuit':    'Haut de gamme et véhicules coup de cœur : ambiance chaleureuse et soignée',
}

export function StyleCardsGrid() {
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
      {CAR_STYLES.map((style) => (
        <div key={style.slug} className="flex gap-3 rounded-xl border border-[#E3E5E8] p-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md">
            <Image src={style.image} alt={style.name} fill className="object-cover" sizes="64px" />
          </div>
          <div className="min-w-0">
            <h3 className="mb-1 text-[15px] font-bold text-ink">{style.name}</h3>
            <p className="mb-2 text-sm leading-relaxed text-[#4A4F57]">{style.desc}</p>
            <p className="text-[13px] font-medium text-[#7A4505]">{AUDIENCE[style.slug]}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
