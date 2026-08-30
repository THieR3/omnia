import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatFcfa, productEmoji, nightCollectionStatus, initials } from '../utils/format'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.getProduct(id).then(setProduct).catch((err) => setError(err.message))
  }, [id])

  if (error) {
    return (
      <div className="app-shell">
        <Header showBack title="Produit" />
        <div className="page">
          <div className="error-banner">{error}</div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="app-shell">
        <Header showBack title="Produit" />
        <p className="center-message">Chargement…</p>
      </div>
    )
  }

  const total = product.prix_omnia * quantity
  const { message: collectionMessage } = nightCollectionStatus()

  const adjustQuantity = (delta) => {
    setQuantity((q) => Math.max(1, Math.min(product.quantite_disponible, q + delta)))
  }

  const handleOrder = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const order = await api.createOrder({
        id_acheteur: user.id,
        id_produit: product.id,
        quantite_commandee: quantity,
      })
      navigate(`/paiement/${order.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-shell">
      <Header showBack title="Fiche produit" />
      <div className="page">
        {product.photo_url ? (
          <img src={product.photo_url} alt={product.nom} className="hero-image" style={{ objectFit: 'cover' }} />
        ) : (
          <div className="hero-image">{productEmoji(product.nom)}</div>
        )}

        <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{product.nom}</h2>
        {product.description && <p style={{ fontSize: 13.5, marginTop: 8 }}>{product.description}</p>}

        <div
          className="producer-link-card"
          role="button"
          tabIndex={0}
          aria-label={`Voir le profil de ${product.producteur_nom || 'ce producteur'}`}
          onClick={() => navigate(`/producteurs/${product.id_producteur}`)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              navigate(`/producteurs/${product.id_producteur}`)
            }
          }}
        >
          {product.producteur_photo_url ? (
            <img src={product.producteur_photo_url} alt={product.producteur_nom} className="producer-link-avatar" />
          ) : (
            <div className="producer-link-avatar">{initials(product.producteur_nom)}</div>
          )}
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>
              {product.producteur_nom || 'Producteur'}
              {product.producteur_verifie && ' ✅'}
            </div>
            <div className="muted">📍 {product.region_origine}</div>
          </div>
          <span className="producer-link-arrow">→</span>
        </div>

        <div className="price-panel">
          <div className="big-price">
            {formatFcfa(product.prix_omnia)}/{product.unite}
          </div>
          <p className="muted" style={{ margin: '2px 0 8px' }}>
            au marché : <span style={{ textDecoration: 'line-through' }}>
              {formatFcfa(product.prix_marche)}
            </span>
          </p>
          <span className="savings-badge">
            Vous économisez {product.pourcentage_economie}%
          </span>
        </div>

        <div className="badge-row">
          <span className="badge-check">📦 Traçabilité garantie</span>
          <span className="badge-check">🔎 Qualité contrôlée</span>
          <span className="badge-check">🌙 Collecte de nuit</span>
        </div>

        <p className="section-title">Quantité ({product.unite})</p>
        <div className="qty-stepper">
          <button type="button" aria-label="Diminuer la quantité" onClick={() => adjustQuantity(-1)}>−</button>
          <span>{quantity}</span>
          <button type="button" aria-label="Augmenter la quantité" onClick={() => adjustQuantity(1)}>+</button>
        </div>
        <p className="muted" style={{ textAlign: 'center' }}>
          {product.quantite_disponible} {product.unite} disponibles
        </p>

        <div className="escrow-note">
          <span>🌙</span>
          <span>{collectionMessage}</span>
        </div>

        {error && <div className="error-banner" style={{ marginTop: 14 }}>{error}</div>}
      </div>

      <div className="sticky-footer">
        <button className="btn-primary" onClick={handleOrder} disabled={submitting}>
          {submitting ? 'Création de la commande…' : `Commander — ${formatFcfa(total)}`}
        </button>
      </div>
    </div>
  )
}
