import { Link } from 'react-router-dom'
import { assetUrl } from '../api/client'
import { euro, type Sock } from '../api/types'
import AddToCart from './AddToCart'

export default function SockCard({ sock }: { sock: Sock }) {
  return (
    <article className="sock-card">
      <Link to={`/socks/${sock.id}`}>
        <span className="picture">{sock.imageUrl && <img src={assetUrl(sock.imageUrl)} alt="" loading="lazy" />}</span>
        <h2>{sock.title}</h2>
      </Link>
      <p className="desc">{sock.description}</p>
      <div className="buy">
        <p className="price">{euro(sock.priceCents)}</p>
        <AddToCart sock={sock} />
      </div>
    </article>
  )
}
