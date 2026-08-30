import { Link } from 'react-router-dom'
import ProductThumb from './ProductThumb'
import { formatFcfa, initials } from '../utils/format'

export default function ProductCard({ product }) {
  return (
    <Link to={`/produits/${product.id}`} className="product-card">
      <ProductThumb product={product} />
      {product.producteur_photo_url ? (
        <img
          src={product.producteur_photo_url}
          alt={product.producteur_nom}
          className="product-avatar-badge"
        />
      ) : (
        <div className="product-avatar-badge">{initials(product.producteur_nom)}</div>
      )}
      <div className="product-card-body">
        <p className="product-name">{product.nom}</p>
        <p className="product-origin">📍 {product.region_origine}</p>
        <div className="price-row">
          <span className="price-omnia">
            {formatFcfa(product.prix_omnia)}/{product.unite}
          </span>
          <span className="price-marche">{formatFcfa(product.prix_marche)}</span>
        </div>
        <span className="savings-badge">Économisez {product.pourcentage_economie}%</span>
      </div>
    </Link>
  )
}
