import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { API_URL, ApiError } from '../api/client'
import { useAuth } from '../context/AuthContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Shared login/register form: client-side validation, server errors shown inline. */
export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/shop'
  const isRegister = mode === 'register'
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState(() => (new URLSearchParams(location.search).get('error') === 'google' ? 'La connexion avec Google a échoué, réessayez' : ''))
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
      <a className="btn-google" href={`${API_URL}/api/auth/google`}>Continuer avec Google</a>
      <p>{isRegister ? <>Déjà inscrit ? <Link to="/login" state={{ from }}>Se connecter</Link></> : <>Pas encore de compte ? <Link to="/register" state={{ from }}>Créer un compte</Link></>}</p>
    </form>
  )
}
