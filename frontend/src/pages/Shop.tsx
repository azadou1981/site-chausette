import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { SockPage } from '../api/types'
import SockCard from '../components/SockCard'

const STYLES = [['', 'Toutes'], ['animaux', 'Animaux'], ['têtes de mort', 'Têtes de mort'], ['gourmandises', 'Gourmandises'], ['fleurs et cœurs', 'Fleurs et cœurs'], ['passions', 'Passions']]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const term = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const [q, setQ] = useState(term)
  const [data, setData] = useState<SockPage | null>(null)
  const [error, setError] = useState('')

  useEffect(() => setQ(term), [term])
  useEffect(() => {
    let stale = false
    setError('')
    api<SockPage>(`/socks?page=${page}&q=${encodeURIComponent(term)}`)
      .then((d) => { if (!stale) setData(d) })
      .catch((e) => { if (!stale) setError(e.message) })
    return () => { stale = true }
  }, [page, term])

  const search = (value: string) => setParams(value ? { q: value } : {})
  const goTo = (p: number) => { setParams({ ...(term && { q: term }), page: String(p) }); document.documentElement.scrollTop = 0 }
  const submit = (e: FormEvent) => { e.preventDefault(); search(q.trim()) }
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <>
      <h1>La boutique</h1>
      <div className="shop-bar">
        <div className="chips" role="group" aria-label="Collections">
          {STYLES.map(([value, label]) => <button key={label} className="chip" aria-pressed={term === value} onClick={() => search(value)}>{label}</button>)}
        </div>
        <form className="search" role="search" onSubmit={submit}>
          <label htmlFor="q" className="sr-only">Rechercher une chaussette</label>
          <input id="q" type="search" placeholder="Chat, vélo, pizza…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" type="submit">Rechercher</button>
        </form>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {data && data.items.length === 0 && (
        <div className="card empty">
          <p>{term ? `Aucune chaussette ne correspond à « ${term} ».` : 'La boutique est vide pour le moment.'}</p>
          {term && <button className="btn" onClick={() => search('')}>Voir toutes les chaussettes</button>}
        </div>
      )}
      <div className="grid">{data?.items.map((s) => <SockCard key={s.id} sock={s} />)}</div>
      {data && pages > 1 && (
        <nav className="pager" aria-label="Pagination">
          <button className="btn" disabled={page <= 1} onClick={() => goTo(page - 1)}>Précédent</button>
          <span>Page {page} sur {pages}</span>
          <button className="btn" disabled={page >= pages} onClick={() => goTo(page + 1)}>Suivant</button>
        </nav>
      )}
    </>
  )
}
