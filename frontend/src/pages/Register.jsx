import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { homeRouteForRole } from '../utils/roles'
import { readImageAsDataUrl } from '../utils/image'
import { isPasswordValid, MIN_PASSWORD_LENGTH } from '../utils/password'
import PasswordInput from '../components/PasswordInput'
import logo from '../assets/logo.jpeg'

const REGIONS = [
  'Dakar',
  'Thiès',
  'Saint-Louis',
  'Ziguinchor',
  'Kaolack',
  'Fatick',
  'Kolda',
  'Louga',
  'Matam',
  'Diourbel',
  'Tambacounda',
  'Kaffrine',
  'Kédougou',
  'Sédhiou',
]

const ROLES = [
  { value: 'acheteur_pro', label: 'Acheteur professionnel', hint: 'Restaurateur, commerçant…' },
  { value: 'producteur', label: 'Producteur', hint: 'Agriculteur, éleveur, pêcheur…' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [role, setRole] = useState('acheteur_pro')
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [email, setEmail] = useState('')
  const [region, setRegion] = useState('')
  const [photo, setPhoto] = useState(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0]
    try {
      setPhoto(await readImageAsDataUrl(file))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isPasswordValid(password)) {
      setError(`Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`)
      return
    }
    if (password !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const utilisateur = await register({
        nom,
        role,
        telephone,
        password,
        email: email || undefined,
        region,
        photo_url: photo || undefined,
      })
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
        <div className="login-hero" style={{ paddingTop: 24 }}>
          <div className="login-logo">
            <img src={logo} alt="Omnia" />
          </div>
          <h2 style={{ margin: '0 0 4px' }}>Créer un compte</h2>
          <p className="muted">Rejoignez la centrale d'approvisionnement Omnia</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="chip-row" style={{ flexWrap: 'wrap' }}>
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              className={`chip ${role === r.value ? 'active' : ''}`}
              onClick={() => setRole(r.value)}
              style={{ flex: '1 0 auto' }}
            >
              {r.label}
            </button>
          ))}
        </div>
        <p className="muted" style={{ marginTop: -6, marginBottom: 16 }}>
          {ROLES.find((r) => r.value === role)?.hint}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 18 }}>
          <label
            htmlFor="photo"
            className="avatar-upload"
            aria-label="Ajouter une photo de profil"
            style={photo ? { backgroundImage: `url(${photo})` } : undefined}
          >
            {!photo && <span aria-hidden="true">📷</span>}
          </label>
          <input id="photo" type="file" accept="image/*" hidden onChange={handlePhotoChange} />
          <span className="muted" style={{ marginTop: 6 }}>Photo de profil (optionnel)</span>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="nom">
            Nom complet
          </label>
          <input
            id="nom"
            className="field-input"
            placeholder="Ex: Aïda Ndiaye"
            autoComplete="name"
            autoFocus
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />

          <label className="field-label" htmlFor="telephone">
            Numéro de téléphone
          </label>
          <input
            id="telephone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="field-input"
            placeholder="+221771234567"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            required
          />

          <label className="field-label" htmlFor="password">
            Mot de passe
          </label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <p className="field-hint">Au moins {MIN_PASSWORD_LENGTH} caractères.</p>

          <label className="field-label" htmlFor="confirmPassword">
            Confirmer le mot de passe
          </label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          {passwordsMismatch && (
            <p className="field-hint field-hint-error">Les mots de passe ne correspondent pas.</p>
          )}

          <label className="field-label" htmlFor="email">
            Email (optionnel)
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className="field-input"
            placeholder="vous@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="field-label" htmlFor="region">
            Région
          </label>
          <select
            id="region"
            className="field-input"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            required
          >
            <option value="" disabled>
              Sélectionner une région
            </option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <button
            className="btn-primary"
            type="submit"
            disabled={loading || !nom || !telephone || !password || !region || passwordsMismatch}
          >
            {loading ? 'Création du compte…' : 'Créer mon compte'}
          </button>
        </form>

        <p className="muted" style={{ textAlign: 'center', marginTop: 16 }}>
          Déjà un compte ?{' '}
          <Link to="/login" style={{ color: 'var(--omnia-green-600)', fontWeight: 700 }}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}
