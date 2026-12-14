// Offline check of the room picture sent with a car (background-reference.server.ts): a showroom is
// sent at the angle the car is seen at, so the car ends up parked square to its walls (the model
// keeps the viewpoint of the room it gets). No network, no cost.
//   npm run check:backgrounds
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { CAR_BACKGROUNDS } from '../src/lib/carBackgrounds'
import { loadBackgroundReference } from '../src/lib/background-reference.server'

async function pixels(base64: string) {
  return sharp(Buffer.from(base64, 'base64')).resize(64, 48, { fit: 'fill' }).greyscale().raw().toBuffer()
}

async function main() {
  for (const b of CAR_BACKGROUNDS) {
    const showroom = b.slug.startsWith('showroom')
    assert.equal(!!b.angled, showroom, `${b.slug} : pièce en biais pour un showroom seulement`)

    for (const recede of [null, 'none'] as const) {
      const r = await loadBackgroundReference(b.slug, recede)
      assert.equal(r.view, 'head-on', `${b.slug} ${recede} : de face`)
      assert.equal(r.mimeType, 'image/jpeg')
    }
    const right = await loadBackgroundReference(b.slug, 'right')
    const left = await loadBackgroundReference(b.slug, 'left')
    if (!showroom) {
      // A seamless studio has no wall to align with: always its head-on picture.
      assert.equal(right.view, 'head-on', b.slug)
      assert.equal(left.view, 'head-on', b.slug)
      continue
    }
    assert.equal(right.view, 'angled-right', b.slug)
    assert.equal(left.view, 'angled-left', b.slug)
    // The left room is the right one mirrored: compare a small greyscale copy, column by column.
    const [r, l] = await Promise.all([pixels(right.base64), pixels(left.base64)])
    let diff = 0
    for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) diff += Math.abs(r[y * 64 + x] - l[y * 64 + (63 - x)])
    assert.ok(diff / (64 * 48) < 6, `${b.slug} : la pièce de gauche est le miroir de celle de droite (écart ${diff / (64 * 48)})`)
    const head = await pixels((await loadBackgroundReference(b.slug, 'none')).base64)
    let other = 0
    for (let i = 0; i < head.length; i++) other += Math.abs(head[i] - r[i])
    assert.ok(other / head.length > 10, `${b.slug} : la pièce en biais n'est pas la pièce de face`)
  }
  assert.rejects(loadBackgroundReference('inconnu', null))
  console.log('OK : décors de face pour les studios, en biais et en miroir pour les showrooms')
}
main().catch(err => { console.error(err); process.exit(1) })
