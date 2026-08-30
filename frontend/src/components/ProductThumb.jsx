import { productEmoji } from '../utils/format'

export default function ProductThumb({ product, className = 'product-thumb' }) {
  if (product?.photo_url) {
    return <img src={product.photo_url} alt={product.nom} className={className} />
  }
  return <div className={className}>{productEmoji(product?.nom)}</div>
}
