import { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import ProductCard from '../components/ProductCard'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

const REGIONS = ['Toutes', 'Saint-Louis', 'Ziguinchor', 'Casamance', 'Thiès', 'Kaolack']

export default function Catalog() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [region, setRegion] = useState('Toutes')

  useEffect(() => {
    setLoading(true)
    const params = region !== 'Toutes' ? { region } : {}
    api
      .getProducts(params)
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [region])

  const filtered = useMemo(() => {
    if (!search.trim()) return products
    const query = search.trim().toLowerCase()
    return products.filter((p) => p.nom.toLowerCase().includes(query))
  }, [products, search])

  return (
    <div className="app-shell">
      <Header />
      <div className="page">
        <p className="muted" style={{ marginBottom: 2 }}>
          Bonjour {user?.nom?.split(' ')[0] || ''} 👋
        </p>
        <p className="section-title" style={{ marginTop: 0 }}>
          Des produits frais, au juste prix.
        </p>

        <div className="search-box">
          <span>🔍</span>
          <input
            placeholder="Rechercher un produit, une région…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chip-row">
          {REGIONS.map((r) => (
            <button
              key={r}
              className={`chip ${region === r ? 'active' : ''}`}
              onClick={() => setRegion(r)}
            >
              {r}
            </button>
          ))}
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="center-message">Chargement du catalogue…</p>
        ) : filtered.length === 0 ? (
          <p className="center-message">Aucun produit trouvé pour cette recherche.</p>
        ) : (
          filtered.map((product) => <ProductCard key={product.id} product={product} />)
        )}
      </div>
      <BottomNav />
    </div>
  )
}
