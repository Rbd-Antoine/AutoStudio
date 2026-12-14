/**
 * Offline checks of the photo dropped on the home page before any account: the same file rules as
 * the editor (HEIC with an empty type accepted by its extension, 20 MB limit, a PDF refused), a
 * waiting photo stale after 24 h, and no throw where the browser has no IndexedDB (here, Node).
 *
 *   npx tsx scripts/check-photo-file.ts   (npm run check:photo-file)
 */
import assert from 'node:assert/strict'
import { validatePhotoFile, MAX_PHOTO_MB, PHOTO_ACCEPT } from '../src/lib/photo-file'
import { isFreshPending, putPendingUpload, hasPendingUpload, takePendingUpload } from '../src/lib/pending-upload'

async function main() {
  // An iPhone photo on Windows Chrome: no MIME type, only the extension says what it is.
  assert.equal(validatePhotoFile({ name: 'IMG_1.HEIC', type: '', size: 3e6 }), null)
  assert.equal(validatePhotoFile({ name: 'a.jpg', type: 'image/jpeg', size: 20 * 1024 * 1024 }), null)
  assert.match(validatePhotoFile({ name: 'a.jpg', type: 'image/jpeg', size: 20 * 1024 * 1024 + 1 })!, /limite est de 20 Mo/)
  assert.match(validatePhotoFile({ name: 'devis.pdf', type: 'application/pdf', size: 1e5 })!, /n'est pas une image/)
  assert.equal(MAX_PHOTO_MB, 20)
  assert.equal(PHOTO_ACCEPT, 'image/jpeg,image/png,image/webp,image/heic,image/heif')

  // Stale after a day, so a photo abandoned last week does not open over a later visit.
  const blob = new Blob(['x'])
  assert.equal(isFreshPending({ file: blob, name: 'a.jpg', type: 'image/jpeg', at: 0 }, 24 * 3600e3 - 1), true)
  assert.equal(isFreshPending({ file: blob, name: 'a.jpg', type: 'image/jpeg', at: 0 }, 24 * 3600e3), false)
  assert.equal(isFreshPending({ file: 'x', name: 'a.jpg', type: 'image/jpeg', at: 0 }, 1), false)
  assert.equal(isFreshPending(undefined), false)

  // Private browsing without IndexedDB: nothing stored, nothing thrown, sign-up goes on.
  assert.equal(await putPendingUpload(new File(['x'], 'a.jpg')), false)
  assert.equal(await hasPendingUpload(), false)
  assert.equal(await takePendingUpload(), null)

  console.log('photo file: OK')
}

main().catch(err => { console.error(err); process.exit(1) })
