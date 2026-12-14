import { useEffect, useState } from 'react'
import type { Sock } from '../api/types'
import { useCart } from '../context/CartContext'

/** Adds one pair and briefly confirms it on the button itself. */
export default function AddToCart({ sock, label = 'Ajouter' }: { sock: Sock; label?: string }) {
  const { add } = useCart()
  const [clicks, setClicks] = useState(0)
  useEffect(() => {
    if (!clicks) return
    const t = setTimeout(() => setClicks(0), 1500)
    return () => clearTimeout(t)
  }, [clicks])
  const soldOut = sock.stock < 1
  return (
    <button
      className="btn"
      disabled={soldOut}
      onClick={() => { add({ sockId: sock.id, title: sock.title, priceCents: sock.priceCents, imageUrl: sock.imageUrl }); setClicks((c) => c + 1) }}
    >
      <span aria-live="polite">{soldOut ? 'Épuisé' : clicks ? 'Ajouté !' : label}</span>
      {!soldOut && <span className="sr-only"> {sock.title}</span>}
    </button>
  )
}
