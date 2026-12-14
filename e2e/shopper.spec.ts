import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const shots = '../.athanor/screenshots'
mkdirSync(shots, { recursive: true })

test('shopper: register, add to cart, checkout; layout fits mobile and desktop', async ({ page }) => {
  for (const [w, h] of [[375, 800], [1280, 800]]) {
    await page.setViewportSize({ width: w, height: h })
    for (const [name, path] of [['home', '/'], ['shop', '/shop']]) {
      await page.goto(path)
      await expect(page.getByRole('button', { name: /ajouter/i }).first()).toBeVisible()
      // `clip` on the body would hide an overflow from scrollWidth, so look at what sticks out of <main> as well
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.querySelector('main')!.scrollWidth <= window.innerWidth)).toBe(true)
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(246, 230, 209)')
      await page.screenshot({ path: `${shots}/${name}-${w}.png` })
    }
  }
  await page.goto('/register')
  await page.getByLabel('Nom').fill('Shopper')
  await page.getByLabel('E-mail').fill(`s${Date.now()}@e2e.test`)
  await page.getByLabel('Mot de passe').fill('shopper-pass-123')
  await page.getByRole('button', { name: /créer mon compte/i }).click()
  await expect(page.getByText(/Déconnexion \(Shopper\)/)).toBeVisible()
  await page.goto('/shop')
  await page.getByRole('button', { name: /ajouter/i }).first().click()
  await expect(page.getByText('Panier (1)')).toBeVisible()
  await page.getByText('Panier (1)').click()
  await page.screenshot({ path: `${shots}/cart.png` })
  await page.getByRole('button', { name: 'Commander' }).click()
  await expect(page.getByRole('heading', { name: 'Vos commandes' })).toBeVisible()
  await expect(page.getByText(/Commande n° \d+/)).toBeVisible()
  await page.screenshot({ path: `${shots}/orders.png` })
})
