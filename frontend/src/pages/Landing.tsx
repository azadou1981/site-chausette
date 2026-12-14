import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Sock, SockPage } from '../api/types'
import beagles from '../assets/socks/beagles.webp'
import bergers from '../assets/socks/bergers.webp'
import bonbons from '../assets/socks/bonbons.webp'
import calavera from '../assets/socks/calavera.webp'
import chatsNoir from '../assets/socks/chats-noir.webp'
import chatsVert from '../assets/socks/chats-vert.webp'
import lion from '../assets/socks/lion.webp'
import muertos from '../assets/socks/muertos.webp'
import outils from '../assets/socks/outils.webp'
import veloBlanc from '../assets/socks/velo-blanc.webp'
import veloRose from '../assets/socks/velo-rose.webp'
import SockCard from '../components/SockCard'

// Each picture with the place of its clothes peg, in % of the width.
const LINE: [string, number][] = [[veloRose, 55], [chatsNoir, 50], [muertos, 36], [beagles, 54], [veloBlanc, 46], [calavera, 39], [outils, 42], [bergers, 63]]
const COLLECTIONS = [
  { q: 'animaux', name: 'Animaux', text: 'Chats, chiens, poules, renards… et un lion à lunettes.', img: lion, tone: 'mustard' },
  { q: 'têtes de mort', name: 'Têtes de mort', text: 'Fleuries, colorées, bonnes à porter toute l’année.', img: calavera, tone: 'pink' },
  { q: 'gourmandises', name: 'Gourmandises', text: 'Bonbons, pizzas et spritz, sans une calorie.', img: bonbons, tone: 'green' },
]

/** Presentation page: who unik. is, the collections, then a few pairs from the shop. */
export default function Landing() {
  const [socks, setSocks] = useState<Sock[]>([])
  // The page stands on its own: without the API the selection is simply left out.
  useEffect(() => { api<SockPage>('/socks?page=1').then((r) => setSocks((r.items ?? []).slice(0, 4))).catch(() => {}) }, [])
  return (
    <>
      <section className="hero">
        <h1>Des chaussettes uniques, comme vous.</h1>
        <p>Des chats, des vélos, des têtes de mort ou des pizzas : portez la paire qui vous ressemble.</p>
        <Link className="btn" to="/shop">Voir la boutique</Link>
        <div className="clothesline" aria-hidden="true">
          <svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 0Q50 40 100 0" /></svg>
          {LINE.map(([src, peg], i) => {
            const t = (i + 0.5) / LINE.length
            return <div key={src} className="hung" style={{ left: `${t * 100}%`, top: `${4 * t * (1 - t) * 100}px`, animationDelay: `${-i * 0.7}s`, '--peg': `${peg}%` } as CSSProperties}><img src={src} alt="" /></div>
          })}
        </div>
      </section>

      <section className="band about">
        <div className="inner">
          <div>
            <h2>unik., c’est quoi ?</h2>
            <p>Une petite marque de chaussettes en coton pour celles et ceux qui n’ont pas envie de s’habiller comme tout le monde.</p>
            <p>Un chat, un vélo, un hot-dog qui dépasse du pantalon : il n’en faut pas plus pour être vous-même. Et si vous préférez les dépareiller, on ne dira rien.</p>
          </div>
          <div className="pair" aria-hidden="true"><img src={chatsVert} alt="" /><img src={outils} alt="" /></div>
        </div>
      </section>

      <section className="band">
        <div className="inner">
          <h2>Trouvez votre paire</h2>
          <div className="styles">
            {COLLECTIONS.map((s) => (
              <Link key={s.q} to={`/shop?q=${encodeURIComponent(s.q)}`} className={`style ${s.tone}`}>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <img src={s.img} alt="" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {socks.length > 0 && (
        <section className="band selection">
          <div className="inner">
            <div className="section-head"><h2>Dans la boutique</h2><Link to="/shop">Voir toutes les chaussettes</Link></div>
            <div className="grid">{socks.map((s) => <SockCard key={s.id} sock={s} />)}</div>
          </div>
        </section>
      )}
    </>
  )
}
