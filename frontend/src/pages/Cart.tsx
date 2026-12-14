import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, assetUrl } from '../api/client'
import { euro } from '../api/types'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const { items, totalCents, setQty, clear } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function checkout() {
    setBusy(true); setError('')
    try {
      await api('/orders', { method: 'POST', body: { items: items.map((i) => ({ sockId: i.sockId, qty: i.qty })) } })
      clear()
      navigate('/orders')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!items.length) return <><h1>Votre panier</h1><div className="card empty"><p>Votre panier est vide.</p><Link className="btn" to="/shop">Voir la boutique</Link></div></>
  return (
    <>
      <h1>Votre panier</h1>
      <ul className="cart-lines">
        {items.map((i) => (
          <li key={i.sockId} className="card cart-line">
            <img src={assetUrl(i.imageUrl)} alt="" />
            <span className="grow"><strong>{i.title}</strong><br />{euro(i.priceCents)}</span>
            <label>Quantité<span className="sr-only"> de {i.title}</span> <input type="number" min={0} max={99} value={i.qty} onChange={(e) => setQty(i.sockId, Number(e.target.value) || 0)} /></label>
            <button className="link" onClick={() => setQty(i.sockId, 0)} aria-label={`Retirer ${i.title}`}>Retirer</button>
          </li>
        ))}
      </ul>
      <p className="price total">Total : {euro(totalCents)}</p>
      {error && <p className="error" role="alert">{error}</p>}
      {user
        ? <button className="btn" disabled={busy} onClick={checkout}>Commander</button>
        : <p><Link to="/login" state={{ from: '/cart' }}>Connectez-vous</Link> ou <Link to="/register" state={{ from: '/cart' }}>créez un compte</Link> pour commander.</p>}
    </>
  )
}
