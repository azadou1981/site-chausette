import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import logo from '../assets/logo.svg'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const navigation = useNavigationType()
  // A new page starts at the top; going back keeps the browser's own scroll position.
  useEffect(() => { if (navigation !== 'POP') document.documentElement.scrollTop = 0 }, [pathname, navigation])
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="unik. comme vous, accueil"><img src={logo} alt="" width={478} height={188} /></Link>
        <nav aria-label="Menu principal">
          <NavLink to="/shop">Boutique</NavLink>
          {user && <NavLink to="/orders">Commandes</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <button className="link" onClick={async () => { await logout(); navigate('/') }}>Déconnexion ({user.name})</button>
          ) : (
            <>
              <NavLink to="/login">Connexion</NavLink>
              <NavLink to="/register">Inscription</NavLink>
            </>
          )}
          <NavLink to="/cart" className="cart-link">Panier ({count})</NavLink>
        </nav>
      </header>
      {/* The landing page has full-width bands; every other page sits in the centred column. */}
      <main className={pathname === '/' ? 'landing' : 'container'}><Outlet /></main>
      <footer className="site-footer">
        <p>unik. comme vous</p>
        <nav aria-label="Pied de page">
          <Link to="/">Présentation</Link>
          <Link to="/shop">Boutique</Link>
          <a href="https://www.instagram.com/unik.commevous" rel="noreferrer" target="_blank">Instagram</a>
        </nav>
      </footer>
    </>
  )
}
