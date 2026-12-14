import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, assetUrl } from '../api/client'
import { euro, type Sock } from '../api/types'
import AddToCart from '../components/AddToCart'

export default function Product() {
  const { id } = useParams()
  const [sock, setSock] = useState<Sock | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { api<Sock>(`/socks/${id}`).then(setSock).catch((e) => setError(e.message)) }, [id])
  if (error) return <p className="error" role="alert">{error}</p>
  if (!sock) return <p>Chargement…</p>
  return (
    <>
      <p><Link to="/shop">← Retour à la boutique</Link></p>
      <article className="product">
        <span className="picture">{sock.imageUrl && <img src={assetUrl(sock.imageUrl)} alt={sock.title} />}</span>
        <div>
          <h1>{sock.title}</h1>
          <p className="price">{euro(sock.priceCents)}</p>
          <p>{sock.description}</p>
          <p className="stock">{sock.stock > 0 ? `${sock.stock} en stock` : 'Épuisé'}</p>
          <AddToCart sock={sock} label="Ajouter au panier" />
        </div>
      </article>
    </>
  )
}
