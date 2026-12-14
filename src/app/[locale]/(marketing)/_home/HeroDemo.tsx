'use client'

import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { BeforeAfter } from '@/components/site/BeforeAfter'
import { comparePicture, compareThumb, decorsFor, decorName, carName, type CarId, type DecorSlug } from '@/lib/showcase'

// The hero is the product itself: one lot photo, its real render, and the four backgrounds to try.
const CAR: CarId = 'sportive'
const DECORS = decorsFor(CAR)

export function HeroDemo() {
  const [decor, setDecor] = useState<DecorSlug>('showroom-nuit')

  // The other renders of this car are fetched when the visitor reaches for the picker (pointer,
  // touch or keyboard), not on load: on a phone's connection they would compete with the
  // hero's own two pictures, the page's largest paint. A click then shows at once.
  const preloaded = useRef(false)
  const preload = () => {
    if (preloaded.current) return
    preloaded.current = true
    for (const d of DECORS) {
      const img = new Image()
      img.sizes = '(min-width: 1024px) 50vw, calc(100vw - 32px)'
      img.srcset = comparePicture(CAR, d).srcSet
    }
  }

  return (
    <div>
      <BeforeAfter
        before={{ ...comparePicture(CAR, 'before'), alt: `Photo d'origine : ${carName(CAR).toLowerCase()} rouge sur un parc d'occasion, ciel gris et sol mouillé` }}
        after={{ ...comparePicture(CAR, decor), alt: `Rendu AutoStudio de la même photo dans le décor ${decorName(decor)}` }}
        sizes="(min-width: 1024px) 50vw, calc(100vw - 32px)"
        priority
        sweep
        className="shadow-[0_30px_60px_-30px_rgba(27,30,34,0.55)]"
      />
      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-sm text-[#5B616B]">Faites glisser pour comparer. Essayez un autre décor&nbsp;:</p>
      </div>
      <div role="group" aria-label="Décor du rendu" onPointerEnter={preload} onTouchStart={preload} onFocus={preload} className="mt-3 grid grid-cols-4 gap-2">
        {DECORS.map(d => {
          const active = d === decor
          return (
            <button
              key={d}
              type="button"
              aria-pressed={active}
              onClick={() => setDecor(d)}
              className={cn(
                'group overflow-hidden rounded-md border bg-white text-left transition-colors',
                active ? 'border-ink ring-1 ring-ink' : 'border-[#E3E5E8] hover:border-[#8A9099]',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={compareThumb(CAR, d)} srcSet={`${compareThumb(CAR, d)} 240w, /compare/${CAR}/${d}-md.webp 720w`} sizes="(min-width: 1024px) 140px, 24vw" alt="" width={240} height={180} loading="lazy" decoding="async" className="block aspect-[4/3] w-full object-cover" />
              <span className={cn('block px-2 py-1.5 text-xs font-medium leading-tight sm:text-[0.8125rem]', active ? 'text-ink' : 'text-[#5B616B]')}>
                {decorName(d)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
