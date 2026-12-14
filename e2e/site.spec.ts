import { expect, test } from '@playwright/test'
import { collectErrors, refuseCookies } from './helpers'

// The public site, on a desktop and on a phone (projects « ordinateur » and « mobile »).

/** Every page the sitemap lists, plus the pages it leaves out on purpose. */
async function publicPaths(baseURL: string, request: import('@playwright/test').APIRequestContext): Promise<string[]> {
  const xml = await (await request.get('/sitemap.xml')).text()
  const fromSitemap = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  const extra = ['/signin', '/signup', '/forgot-password', '/unsubscribe', '/book-a-demo']
  return [...new Set([...fromSitemap, ...extra])].filter(p => !p.startsWith('/api')).sort()
}

test('chaque page publique répond, a un titre et un h1, sans erreur ni débordement, et son image d’aperçu existe', async ({ page, request, baseURL }) => {
  test.setTimeout(600_000)
  const paths = await publicPaths(baseURL!, request)
  expect(paths.length).toBeGreaterThan(30)
  const problems: string[] = []
  // Preview images for link cards (og:image, twitter:image), checked once each after the loop.
  const previews = new Map<string, string>()
  for (const path of paths) {
    const errors = collectErrors(page)
    const res = await page.goto(path, { waitUntil: 'load' })
    if (!res || res.status() !== 200) { problems.push(`${path} : HTTP ${res?.status()}`); continue }
    const title = await page.title()
    if (!title.trim()) problems.push(`${path} : pas de <title>`)
    if ((await page.locator('h1').count()) !== 1) problems.push(`${path} : ${await page.locator('h1').count()} h1`)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    if (overflow > 0) problems.push(`${path} : débordement horizontal de ${overflow} px`)
    if (errors.length) problems.push(`${path} : ${errors.join(' | ')}`)
    for (const url of await page.locator('meta[property="og:image"], meta[name="twitter:image"]').evaluateAll(ms => ms.map(m => m.getAttribute('content')!))) {
      previews.set(new URL(url, baseURL).pathname, path)
    }
    page.removeAllListeners('console')
    page.removeAllListeners('pageerror')
  }
  for (const [image, path] of previews) {
    const res = await request.get(image)
    if (res.status() !== 200) problems.push(`${path} : image d’aperçu ${image} en HTTP ${res.status()}`)
  }
  expect(previews.size).toBeGreaterThan(5)
  expect(problems).toEqual([])
})

test('les liens internes de l’accueil, des tarifs et du pied de page mènent quelque part', async ({ page, request }) => {
  const hrefs = new Set<string>()
  for (const path of ['/', '/pricing', '/features']) {
    await page.goto(path)
    for (const href of await page.locator('a[href^="/"]').evaluateAll(as => as.map(a => a.getAttribute('href')!))) {
      hrefs.add(href.split('#')[0] || '/')
    }
  }
  const broken: string[] = []
  for (const href of hrefs) {
    const res = await request.get(href, { maxRedirects: 5 })
    if (res.status() >= 400) broken.push(`${href} : ${res.status()}`)
  }
  expect(broken).toEqual([])
})

test('accueil : la zone de dépôt et l’essai sans photo sont visibles dès l’arrivée', async ({ page }) => {
  await page.goto('/')
  await refuseCookies(page)
  await expect(page.getByRole('button', { name: /Déposez la photo d'une voiture/ })).toBeInViewport()
  const cta = page.getByRole('link', { name: 'Ou commencer sans photo' })
  await expect(cta).toBeInViewport()
  await expect(page.getByRole('banner').getByRole('link', { name: 'Essai gratuit' }).first()).toBeInViewport()
  await cta.click()
  await expect(page).toHaveURL(/\/signup/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Créer votre compte')
})

test('accueil : l’encadré « Ce qu’AutoStudio vérifie » ne cite que de vraies vérifications', async ({ page }) => {
  await page.goto('/')
  // What the render route really checks before any credit: a car on the photo (photo check),
  // its angle (the same reading), and the file's real image format. The framing is imposed on the
  // render (nearest aspect ratio), not checked.
  const box = page.getByRole('list', { name: 'Ce qu’AutoStudio vérifie' })
  await expect(box.getByRole('listitem')).toHaveText([/bien une voiture/, /L’angle de la voiture/, /bien une photo/])
})

test('accueil : le comparateur du haut se pilote au clavier', async ({ page }) => {
  await page.goto('/')
  await refuseCookies(page)
  const slider = page.getByRole('slider', { name: "Comparer la photo d'origine et le rendu" }).first()
  const start = Number(await slider.getAttribute('aria-valuenow'))
  await slider.focus()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(slider).not.toHaveAttribute('aria-valuenow', String(start))
})

test('fonctionnalités : le lien « tous les décors » de l’accueil ouvre la galerie, où l’on change de décor', async ({ page }) => {
  await page.goto('/')
  await refuseCookies(page)
  await page.getByRole('link', { name: 'Essayer toutes les voitures sur tous les décors' }).click()
  await expect(page).toHaveURL(/\/features#exemples$/)
  const gallery = page.locator('#exemples')
  await expect(gallery).toBeInViewport()
  const decor = gallery.getByRole('button', { name: /Studio blanc/ })
  await decor.click()
  await expect(decor).toHaveAttribute('aria-pressed', 'true')
  await expect(gallery.getByRole('img', { name: /dans le décor studio blanc/i })).toBeVisible()
})

test('accueil : une ancre du menu tombe sous l’en-tête collant', async ({ page, isMobile }) => {
  await page.goto('/')
  await refuseCookies(page)
  if (isMobile) {
    await page.getByRole('button', { name: 'Ouvrir le menu' }).click()
    await page.locator('#mobile-menu').getByRole('link', { name: 'FAQ' }).click()
  } else {
    await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'FAQ' }).click()
  }
  await expect(page).toHaveURL(/#faq$/)
  const faq = page.locator('#faq')
  await expect(faq).toBeInViewport()
  await page.waitForTimeout(800) // the smooth scroll settles
  const header = await page.locator('header').first().boundingBox()
  const box = await faq.boundingBox()
  expect(box!.y).toBeGreaterThanOrEqual((header?.height ?? 64) - 2)
  expect(box!.y).toBeLessThan(200)
})

test('les éditions retirées redirigent vers le français', async ({ request }) => {
  const res = await request.get('/en/pricing', { maxRedirects: 0 })
  expect([301, 308]).toContain(res.status())
  expect(res.headers()['location']).toMatch(/\/pricing$/)
})

test('robots.txt et sitemap.xml répondent', async ({ request }) => {
  expect((await request.get('/robots.txt')).status()).toBe(200)
  expect((await request.get('/sitemap.xml')).status()).toBe(200)
})
