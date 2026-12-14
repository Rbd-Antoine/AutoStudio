import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { creditsOf, deleteAccount, query, refuseCookies, resetSignupLimit, tokenFor } from './helpers'

// A dealer's whole journey, in order, on a fresh account: sign-up from the pricing page, the
// workspace, a real render (E2E_RENDER=1 only: it calls Gemini), the email link, a photo without
// a car refused, the library, billing without Stripe, the brand kit, sign-out, a forgotten
// password. The account is deleted at the end.
test.describe.configure({ mode: 'serial' })

const RENDER = process.env.E2E_RENDER === '1'
const email = `parcours-${Date.now()}@autostudio.local`
const password = 'Parcours-2026'
const newPassword = 'Nouveau-mdp-2026'
const fixture = (name: string) => path.join(__dirname, 'fixtures', name)

let page: Page

test.beforeAll(async ({ browser }) => {
  await resetSignupLimit()
  page = await browser.newPage()
})

test.afterAll(async () => {
  await page.close()
  await deleteAccount(email)
})

test('inscription depuis les tarifs : l’offre choisie est rappelée, puis l’attente de l’email', async () => {
  await page.goto('/pricing')
  await refuseCookies(page)
  await page.goto('/signup?plan=pro')
  // Visible copies only: while React streams the page, its content also sits for a moment in a
  // hidden block (div[hidden]) before being moved into place.
  await expect(page.getByText(/Vous avez choisi l.offre/).filter({ visible: true })).toContainText('Pro')

  // A weak password is explained instead of silently refused.
  await page.getByLabel('Nom complet').fill('Camille Test')
  await page.getByLabel(/Nom du garage/).fill('Garage du Parcours')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel(/Mot de passe/).fill('court')
  await page.getByRole('button', { name: /Créer mon compte/ }).click()
  await expect(page).toHaveURL(/\/signup/)

  await page.getByLabel(/Mot de passe/).fill(password)
  await page.getByRole('button', { name: /Créer mon compte/ }).click()
  await expect(page).toHaveURL(/\/check-email/, { timeout: 30_000 })
})

test('tableau de bord : les crédits offerts sont affichés', async () => {
  const { monthly, bonus } = await creditsOf(email)
  expect(monthly + bonus).toBeGreaterThan(0)
  await page.goto('/app')
  await expect(page.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeVisible()
  await expect(page.locator('p', { hasText: 'crédits restants' }).first()).toContainText(`${monthly + bonus} crédits restants`)
})

test('éditeur : un vrai rendu, un crédit débité, le rendu se télécharge', async () => {
  test.skip(!RENDER, 'vrai rendu Gemini : lancer avec E2E_RENDER=1')
  test.setTimeout(240_000)
  const before = await creditsOf(email)
  await page.goto('/app/editor')
  await page.locator('input[type="file"][multiple]').setInputFiles(fixture('voiture.jpg'))
  await page.getByRole('button', { name: /Générer mon rendu/ }).click()
  await expect(page.getByText('Rendu généré').filter({ visible: true })).toBeVisible({ timeout: 200_000 })
  const after = await creditsOf(email)
  expect(after.monthly + after.bonus).toBe(before.monthly + before.bonus - 1)

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Télécharger' }).first().click()
  expect((await download).suggestedFilename()).toMatch(/^autostudio-.*\.png$/)
})

test('email confirmé par le lien reçu', async () => {
  const token = await tokenFor('verify', email)
  await page.goto(`/api/auth/verify-email?token=${token}&email=${encodeURIComponent(email)}`)
  await expect(page).toHaveURL(/\/app/)
  const [user] = await query<{ verified: Date | null }>('SELECT "emailVerified" AS verified FROM "User" WHERE email = $1', [email])
  expect(user.verified).not.toBeNull()
})

test('éditeur : une photo sans voiture est refusée sans débit', async () => {
  test.skip(!RENDER, 'lecture de la photo par Gemini : lancer avec E2E_RENDER=1')
  test.setTimeout(120_000)
  const before = await creditsOf(email)
  await page.goto('/app/editor')
  await page.locator('input[type="file"][multiple]').setInputFiles(fixture('sans-voiture.jpg'))
  await page.getByRole('button', { name: /Générer mon rendu/ }).click()
  await expect(page.getByRole('alert').filter({ hasText: /Aucun véhicule/ })).toBeVisible({ timeout: 90_000 })
  expect(await creditsOf(email)).toEqual(before)
})

test('bibliothèque : le rendu s’y trouve et se télécharge, ou l’invitation à commencer', async () => {
  await page.goto('/app/library')
  if (!RENDER) {
    await expect(page.getByRole('heading', { name: 'Aucun rendu encore' })).toBeVisible()
    return
  }
  await page.locator('main button img').first().click()
  const link = page.getByRole('link', { name: 'Télécharger' })
  await expect(link).toHaveAttribute('download', /^autostudio-.*\.png$/)
})

test('facturation sans Stripe : le choix d’un plan ou d’un pack donne un message clair', async () => {
  await page.goto('/app/billing')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Découverte')

  await page.getByRole('button', { name: 'Choisir un plan' }).click()
  await expect(page.getByRole('heading', { name: 'Changer de plan' })).toBeFocused()

  await page.getByRole('button', { name: /Passer à Essentiel/ }).click()
  await expect(page.getByRole('alert').filter({ hasText: /paiement est temporairement indisponible/ })).toBeVisible()

  await page.getByRole('button', { name: 'Recharger' }).click()
  await page.getByRole('button', { name: /^Payer / }).click()
  await expect(page.getByText(/paiement est temporairement indisponible/).last()).toBeVisible()
})

test('kit de marque : le nom et le logo sont enregistrés', async () => {
  await page.goto('/app/brand-kit')
  const name = page.getByLabel("Nom de l'entreprise")
  await name.fill('Garage du Parcours')
  await page.locator('input[type="file"]').setInputFiles(path.join(__dirname, '..', 'scripts', 'marketing', 'demo', 'logo-votre-garage.png'))
  await expect(page.getByRole('button', { name: 'Changer le logo' }).first()).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('button', { name: /Enregistré/ })).toBeVisible({ timeout: 30_000 })
  await page.reload()
  await expect(page.getByLabel("Nom de l'entreprise")).toHaveValue('Garage du Parcours')
  await expect(page.getByRole('button', { name: 'Changer le logo' }).first()).toBeVisible()
})

test('déconnexion : l’espace renvoie vers la connexion, qui ramène à la page demandée', async () => {
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page).toHaveURL(/\/signin/)
  await page.goto('/app/library')
  await expect(page).toHaveURL(/\/signin\?callbackUrl=/)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL(/\/app\/library/)
})

test('mot de passe oublié : lien reçu, nouveau mot de passe, connexion', async () => {
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page).toHaveURL(/\/signin/)
  await page.goto('/forgot-password')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: /Envoyer le lien/ }).click()
  await expect.poll(() => tokenFor('reset', email).catch(() => ''), { timeout: 15_000 }).not.toBe('')

  const token = await tokenFor('reset', email)
  await page.goto(`/reset-password?token=${token}&email=${encodeURIComponent(email)}`)
  await page.locator('#password').fill(newPassword)
  await page.locator('#password2').fill(newPassword)
  await page.getByRole('button', { name: /Enregistrer le mot de passe/ }).click()
  await expect(page).toHaveURL(/\/signin/, { timeout: 15_000 })

  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByRole('alert')).toBeVisible()

  await page.getByLabel('Mot de passe', { exact: true }).fill(newPassword)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL(/\/app/)
})
