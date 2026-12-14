import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import App from './App'

it('opens on the presentation page, with a way into the shop', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) =>
    String(url).endsWith('/csrf') ? new Response(JSON.stringify({ csrfToken: 't' })) : new Response('{}', { status: 401 })))
  render(<App />)
  expect(await screen.findByRole('heading', { level: 1, name: /chaussettes uniques, comme vous/i })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Voir la boutique' }).getAttribute('href')).toBe('/shop')
  expect(screen.getByRole('link', { name: /unik\. comme vous/i })).toBeTruthy()
  expect(screen.getByRole('link', { name: /panier \(0\)/i })).toBeTruthy()
  expect(await screen.findByRole('link', { name: /connexion/i })).toBeTruthy()
})
