import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Header from '../components/Header'
import ProductCard from '../components/ProductCard'
import { api } from '../api/client'
import { initials } from '../utils/format'

export default function ProducerProfile() {
  const { id } = useParams()
  const [producteur, setProducteur] = useState(null)
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.getUser(id), api.getProducts({ producteur_id: id })])
      .then(([u, p]) => {
        setProducteur(u)
        setProducts(p)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="app-shell">
      <Header showBack title="Profil producteur" />
      <div className="page">
        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="center-message">Chargement…</p>
        ) : (
          producteur && (
            <>
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                {producteur.photo_url ? (
                  <img src={producteur.photo_url} alt={producteur.nom} className="producer-hero-avatar" />
                ) : (
                  <div className="producer-hero-avatar">{initials(producteur.nom)}</div>
                )}
                <h2 style={{ margin: '0 0 4px' }}>{producteur.nom}</h2>
                <p className="muted">
                  📍 {producteur.region}
                  {producteur.est_verifie && ' · ✅ Producteur vérifié'}
                </p>
              </div>

              <p className="section-title">
                Produits proposés ({products.length})
              </p>
              {products.length === 0 ? (
                <p className="center-message">Aucun produit disponible pour le moment.</p>
              ) : (
                products.map((product) => <ProductCard key={product.id} product={product} />)
              )}
            </>
          )
        )}
      </div>
    </div>
  )
}
