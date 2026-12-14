import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { dateTime, euro, type Order } from '../api/types'

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { api<{ items: Order[] }>('/orders').then((r) => setOrders(r.items)).catch((e) => setError(e.message)) }, [])
  if (error) return <p className="error" role="alert">{error}</p>
  if (!orders) return <p>Chargement…</p>
  return (
    <>
      <h1>Vos commandes</h1>
      {orders.length === 0 && <p>Aucune commande pour le moment.</p>}
      {orders.map((o) => (
        <section key={o.id} className="card order">
          <h2>Commande n° {o.id} · {euro(o.totalCents)}</h2>
          <p>{dateTime(o.createdAt)}</p>
          <ul>{o.items.map((i) => <li key={i.sockId}>{i.qty} × {i.title} ({euro(i.unitPriceCents)})</li>)}</ul>
        </section>
      ))}
    </>
  )
}
