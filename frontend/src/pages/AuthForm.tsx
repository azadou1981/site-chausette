import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { API_URL, ApiError } from '../api/client'
import { useAuth } from '../context/AuthContext'

const GOOGLE_ERRORS: Record<string, string> = {
  google: 'La connexion avec Google a échoué, réessayez',
  google_config: 'La connexion avec Google n’est pas encore activée sur ce site',
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Shared login/register form: client-side validation, server errors shown inline. */
export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/shop'
  const isRegister = mode === 'register'
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState(() => GOOGLE_ERRORS[new URLSearchParams(location.search).get('error') ?? ''] ?? '')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get('name') ?? '').trim()
    const email = String(f.get('email')).trim()
    const password = String(f.get('password'))
    const errs: Record<string, string> = {}
    if (isRegister && !name) errs.name = 'Indiquez votre nom'
    if (!EMAIL_RE.test(email)) errs.email = 'Indiquez une adresse e-mail valide'
    if (isRegister ? password.length < 8 : !password) errs.password = isRegister ? 'Le mot de passe doit contenir au moins 8 caractères' : 'Indiquez votre mot de passe'
    setErrors(errs)
    setFormError('')
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      if (isRegister) await register(name, email, password)
      else await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        const fields: Record<string, string> = {}
        err.details?.forEach((d) => { fields[d.path] = 'Valeur non valide' })
        setErrors(fields)
        setFormError(err.message)
      } else setFormError('Connexion au serveur impossible, réessayez')
    } finally {
      setBusy(false)
    }
  }

  const field = (id: string, label: string, type: string, auto: string) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} type={type} autoComplete={auto} aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `${id}-err` : undefined} />
      {errors[id] && <span id={`${id}-err`} className="error">{errors[id]}</span>}
    </div>
  )

  return (
    <form className="card auth-form" onSubmit={onSubmit} noValidate>
      <h1>{isRegister ? 'Créer un compte' : 'Connexion'}</h1>
      {formError && <p role="alert" className="error">{formError}</p>}
      {isRegister && field('name', 'Nom', 'text', 'name')}
      {field('email', 'E-mail', 'email', 'email')}
      {field('password', 'Mot de passe', 'password', isRegister ? 'new-password' : 'current-password')}
      <button className="btn" type="submit" disabled={busy}>{isRegister ? 'Créer mon compte' : 'Se connecter'}</button>
      <a className="btn-google" href={`${API_URL}/api/auth/google`}>
        <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        Continuer avec Google
      </a>
      <p>{isRegister ? <>Déjà inscrit ? <Link to="/login" state={{ from }}>Se connecter</Link></> : <>Pas encore de compte ? <Link to="/register" state={{ from }}>Créer un compte</Link></>}</p>
    </form>
  )
}
