import { useEffect, useState } from 'react'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import ProductThumb from '../components/ProductThumb'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatFcfa, initials } from '../utils/format'
import { readImageAsDataUrl } from '../utils/image'

const UNITES = ['kg', 'L', 'unité']

const EMPTY_FORM = {
  nom: '',
  description: '',
  prix_omnia: '',
  prix_marche: '',
  unite: 'kg',
  region_origine: '',
  quantite_disponible: '',
  photo_url: '',
}

export default function ProducerSpace() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const loadProducts = () => {
    if (!user) return
    setLoading(true)
    api
      .getProducts({ producteur_id: user.id, tous: 'true' })
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(loadProducts, [user])

  const updateField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0]
    try {
      const dataUrl = await readImageAsDataUrl(file)
      setForm((f) => ({ ...f, photo_url: dataUrl || '' }))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await api.createProduct({
        ...form,
        photo_url: form.photo_url || undefined,
        prix_omnia: Number(form.prix_omnia),
        prix_marche: Number(form.prix_marche),
        quantite_disponible: Number(form.quantite_disponible),
        id_producteur: user.id,
      })
      setForm(EMPTY_FORM)
      setShowForm(false)
      loadProducts()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-shell">
      <Header title="Mes produits" />
      <div className="page">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          {user?.photo_url ? (
            <img src={user.photo_url} alt={user.nom} className="producer-link-avatar" style={{ objectFit: 'cover' }} />
          ) : (
            <div className="producer-link-avatar">{initials(user?.nom)}</div>
          )}
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{user?.nom}</div>
            <div className="muted">📍 {user?.region}</div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div className="summary-row">
            <span>Solde disponible</span>
            <span style={{ fontWeight: 800, color: 'var(--omnia-green-900)' }}>
              {formatFcfa(user?.solde)}
            </span>
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Annuler' : '+ Ajouter un produit'}
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} className="card" style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
              <label
                htmlFor="photo_url"
                className="avatar-upload avatar-upload-square"
                aria-label="Ajouter une photo du produit"
                style={form.photo_url ? { backgroundImage: `url(${form.photo_url})` } : undefined}
              >
                {!form.photo_url && <span aria-hidden="true">📷</span>}
              </label>
              <input id="photo_url" type="file" accept="image/*" hidden onChange={handlePhotoChange} />
              <span className="muted" style={{ marginTop: 6 }}>Photo du produit (optionnel)</span>
            </div>

            <label className="field-label" htmlFor="nom">Nom du produit</label>
            <input id="nom" className="field-input" value={form.nom} onChange={updateField('nom')} required />

            <label className="field-label" htmlFor="description">Description</label>
            <input
              id="description"
              className="field-input"
              value={form.description}
              onChange={updateField('description')}
            />

            <label className="field-label" htmlFor="prix_omnia">Prix Omnia (FCFA)</label>
            <input
              id="prix_omnia"
              type="number"
              min="1"
              className="field-input"
              value={form.prix_omnia}
              onChange={updateField('prix_omnia')}
              required
            />

            <label className="field-label" htmlFor="prix_marche">Prix marché de référence (FCFA)</label>
            <input
              id="prix_marche"
              type="number"
              min="1"
              className="field-input"
              value={form.prix_marche}
              onChange={updateField('prix_marche')}
              required
            />

            <label className="field-label" htmlFor="unite">Unité</label>
            <select id="unite" className="field-input" value={form.unite} onChange={updateField('unite')}>
              {UNITES.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>

            <label className="field-label" htmlFor="region_origine">Région d'origine</label>
            <input
              id="region_origine"
              className="field-input"
              value={form.region_origine}
              onChange={updateField('region_origine')}
              required
            />

            <label className="field-label" htmlFor="quantite_disponible">Quantité disponible</label>
            <input
              id="quantite_disponible"
              type="number"
              min="0"
              className="field-input"
              value={form.quantite_disponible}
              onChange={updateField('quantite_disponible')}
              required
            />

            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Publication…' : 'Publier le produit'}
            </button>
          </form>
        )}

        <p className="section-title" style={{ marginTop: 20 }}>Mes produits publiés</p>
        {loading ? (
          <p className="center-message">Chargement…</p>
        ) : products.length === 0 ? (
          <p className="center-message">Vous n'avez pas encore publié de produit.</p>
        ) : (
          products.map((product) => (
            <div className="product-card" key={product.id}>
              <ProductThumb product={product} />
              <div className="product-card-body">
                <p className="product-name">{product.nom}</p>
                <p className="product-origin">📍 {product.region_origine}</p>
                <div className="price-row">
                  <span className="price-omnia">
                    {formatFcfa(product.prix_omnia)}/{product.unite}
                  </span>
                  <span className="muted">· {product.quantite_disponible} {product.unite} dispo</span>
                </div>
                {!product.est_actif && <span className="status-pill" style={{ marginTop: 6 }}>Inactif</span>}
              </div>
            </div>
          ))
        )}
      </div>
      <BottomNav />
    </div>
  )
}
