'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { BeforeAfter } from '@/components/site/BeforeAfter'
import {
  SHOWCASE_CARS, comparePicture, compareThumb, decorsFor, decorName, carName, type CarId, type DecorSlug,
} from '@/lib/showcase'
import { fr } from '@/lib/typo'

// The gallery on the dark showroom band: any of the four cars in any of its backgrounds.
export function Showcase({ note }: { note: string }) {
  const [car, setCar] = useState<CarId>('suv')
  const [decor, setDecor] = useState<DecorSlug>('showroom-lumiere')
  const decors = decorsFor(car)

  useEffect(() => {
    const id = window.setTimeout(() => {
      for (const d of decorsFor(car)) {
        const img = new Image()
        img.sizes = '(min-width: 1024px) 66vw, 100vw'
        img.srcset = comparePicture(car, d).srcSet
      }
    }, 400)
    return () => window.clearTimeout(id)
  }, [car])

  const pickCar = (next: CarId) => {
    setCar(next)
    if (!decorsFor(next).includes(decor)) setDecor('showroom-nuit')
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-10">
      <div>
      <BeforeAfter
        before={{ ...comparePicture(car, 'before'), alt: `Photo d'origine : ${carName(car).toLowerCase()} sur un parc de véhicules d'occasion` }}
        after={{ ...comparePicture(car, decor), alt: `Rendu AutoStudio : ${carName(car).toLowerCase()} dans le décor ${decorName(decor)}` }}
        sizes="(min-width: 1024px) 66vw, 100vw"
        className="ring-1 ring-showroom-line"
      />
        <p className="mt-4 text-sm leading-relaxed text-[#9AA0A8]">{fr(note)}</p>
      </div>
      <div className="flex flex-col gap-8">
        <Picker
          label="La voiture"
          items={SHOWCASE_CARS.map(c => ({ id: c.id, name: c.name, thumb: compareThumb(c.id, 'before'), large: `/compare/${c.id}/before-md.webp 600w` }))}
          value={car}
          onPick={id => pickCar(id as CarId)}
        />
        <Picker
          label="Le décor"
          items={decors.map(d => ({ id: d, name: decorName(d), thumb: compareThumb(car, d), large: `/compare/${car}/${d}-sm.webp 1000w` }))}
          value={decor}
          onPick={id => setDecor(id as DecorSlug)}
        />
      </div>
    </div>
  )
}

// Toggle buttons (aria-pressed) rather than radios: radios promise arrow-key navigation, a row of
// buttons is what this is and works with Tab alone.
function Picker({ label, items, value, onPick }: { label: string; items: { id: string; name: string; thumb: string; large: string }[]; value: string; onPick: (id: string) => void }) {
  const id = `picker-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div>
      <h3 id={id} className="text-sm font-semibold text-white">{label}</h3>
      <div role="group" aria-labelledby={id} className="mt-3 grid grid-cols-2 gap-2">
        {items.map(item => {
          const active = item.id === value
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => onPick(item.id)}
              className={cn(
                'overflow-hidden rounded-md border text-left transition-colors',
                active ? 'border-[#F2A93B] ring-1 ring-[#F2A93B]' : 'border-showroom-line hover:border-[#5B616B]',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.thumb} srcSet={`${item.thumb} 240w, ${item.large}`} sizes="(min-width: 1024px) 190px, 45vw" alt="" width={240} height={180} loading="lazy" decoding="async" className="block aspect-[4/3] w-full object-cover" />
              <span className={cn('block bg-showroom-2 px-2.5 py-2 text-[0.8125rem] font-medium leading-tight', active ? 'text-white' : 'text-[#A9AEB6]')}>
                {item.name}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
