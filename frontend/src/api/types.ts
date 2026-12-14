export interface Sock { id: number; title: string; description: string; priceCents: number; imageUrl: string | null; stock: number }
export interface SockPage { items: Sock[]; page: number; pageSize: number; total: number }
export interface Order { id: number; totalCents: number; createdAt: string; items: { sockId: number; title: string; unitPriceCents: number; qty: number }[] }
const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
export const euro = (cents: number) => eur.format(cents / 100)
export const dateTime = (iso: string) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })
