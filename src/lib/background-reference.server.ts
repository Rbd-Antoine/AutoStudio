import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { CAR_BACKGROUNDS } from './carBackgrounds'

/** Which way the car's length runs off in the photo (photo-check.server.ts): 'none' for a car seen
 *  from the front, the side or the back. */
export type CarRecede = 'left' | 'right' | 'none'
export type RoomView = 'head-on' | 'angled-right' | 'angled-left'

export interface BackgroundReference {
  base64: string
  mimeType: 'image/jpeg'
  view: RoomView
}

// The room sent with the car. The model keeps the viewpoint of the room it gets (trials of
// 2026-12-14), so a showroom goes at the angle the car is seen at: its angled picture (long walls
// running off to the right) for a car running off to the right, that picture mirrored for one
// running off to the left, the head-on picture otherwise or when the direction is unknown. Read
// once per cold start and kept in memory; JPEG whatever the file, a format Gemini accepts.
const cache = new Map<string, Promise<BackgroundReference>>()

export function loadBackgroundReference(slug: string, recede: CarRecede | null): Promise<BackgroundReference> {
  const bg = CAR_BACKGROUNDS.find(b => b.slug === slug)
  if (!bg) return Promise.reject(new Error(`Fond inconnu : ${slug}`))
  const view: RoomView = !bg.angled || !recede || recede === 'none' ? 'head-on' : recede === 'right' ? 'angled-right' : 'angled-left'
  const key = `${slug}:${view}`
  const cached = cache.get(key)
  if (cached) return cached

  const promise = (async () => {
    const file = view === 'head-on' ? bg.image : bg.angled!
    const image = sharp(await readFile(path.join(process.cwd(), 'public', file)))
    const jpeg = await (view === 'angled-left' ? image.flop() : image).jpeg({ quality: 90 }).toBuffer()
    return { base64: jpeg.toString('base64'), mimeType: 'image/jpeg' as const, view }
  })()
  // A failed read is not kept: the next render tries again.
  promise.catch(() => cache.delete(key))
  cache.set(key, promise)
  return promise
}
