import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { homeRouteForRole } from '../utils/roles'
import PasswordInput from '../components/PasswordInput'
import logo from '../assets/logo.jpeg'

const DEMO_PASSWORD = 'omnia123'

const DEMO_ACCOUNTS = [
  { nom: 'Aïda Ndiaye', role: 'Acheteuse pro — Dakar', telephone: '+221774445566' },
  { nom: 'Moussa Diallo', role: 'Producteur — Saint-Louis', telephone: '+221771112233' },
  { nom: 'Admin Omnia', role: 'Opérateur — Dakar', telephone: '+221770001122' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [telephone, setTelephone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e, override) => {
    e?.preventDefault()
    const phone = override?.telephone || telephone
    const pass = override?.password || password
    if (!phone || !pass) return
    setLoading(true)
    setError('')
    try {
      const utilisateur = await login(phone, pass)
      navigate(homeRouteForRole(utilisateur.role))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <div className="page-narrow">
        <div className="login-hero">
          <div className="login-logo">
            <img src={logo} alt="Omnia" />
          </div>
          <h2 style={{ margin: '0 0 4px' }}>Omnia</h2>
          <p className="muted">La centrale d'approvisionnement agricole numérique du Sénégal</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="telephone">
            Numéro de téléphone
          </label>
          <input
            id="telephone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            autoFocus
            className="field-input"
            placeholder="+221 77 000 00 00"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
          />

          <label className="field-label" htmlFor="password">
            Mot de passe
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="btn-primary" type="submit" disabled={loading || !telephone || !password}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        <p className="muted" style={{ textAlign: 'center', marginTop: 16 }}>
          Pas encore de compte ?{' '}
          <Link to="/inscription" style={{ color: 'var(--omnia-green-600)', fontWeight: 700 }}>
            Créer un compte
          </Link>
        </p>

        <p className="section-title" style={{ marginTop: 28 }}>
          Comptes de démonstration
        </p>
        <p className="muted" style={{ marginTop: -6 }}>
          Mot de passe : <code>{DEMO_PASSWORD}</code>
        </p>
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.telephone}
            className="demo-account"
            onClick={(e) =>
              handleSubmit(e, { telephone: account.telephone, password: DEMO_PASSWORD })
            }
          >
            <span>
              <b>{account.nom}</b>
              <span>{account.role}</span>
            </span>
            <span>→</span>
          </button>
        ))}
      </div>
    </div>
  )
}
