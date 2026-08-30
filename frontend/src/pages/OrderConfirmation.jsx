import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { api } from '../api/client'
import { formatDateTime, formatFcfa } from '../utils/format'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getOrder(orderId).then(setOrder).catch((err) => setError(err.message))
  }, [orderId])

  if (!order) {
    return (
      <div className="app-shell">
        <Header title="Confirmation" />
        {error ? <div className="page"><div className="error-banner">{error}</div></div> : <p className="center-message">Chargement…</p>}
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Header title="Confirmation" />
      <div className="page">
        <div className="confirm-hero">
          <div className="confirm-check">✓</div>
          <h2 style={{ margin: '0 0 6px' }}>Commande confirmée</h2>
          <p className="muted">
            Votre paiement est sécurisé. Le producteur a été notifié et prépare votre commande.
          </p>
        </div>

        <div className="card">
          <div className="summary-row">
            <span>Produit</span>
            <span>{order.produit_nom}</span>
          </div>
          <div className="summary-row">
            <span>Quantité</span>
            <span>{order.quantite_commandee}</span>
          </div>
          <div className="summary-row">
            <span>Statut</span>
            <span className="status-pill">{order.statut}</span>
          </div>
          <div className="summary-row">
            <span>Collecte prévue</span>
            <span>{formatDateTime(order.timeline.collecte_prevue) || '—'}</span>
          </div>
          <div className="summary-row total">
            <span>Total payé</span>
            <span>{formatFcfa(order.cout_total + order.cout_livraison)}</span>
          </div>
        </div>

        <p className="muted" style={{ marginTop: 16, textAlign: 'center' }}>
          Ceci est un prototype de démonstration — aucune facture réelle n'est émise.
        </p>
      </div>

      <div className="sticky-footer">
        <Link to={`/suivi/${order.id}`}>
          <button className="btn-primary">Suivre ma commande</button>
        </Link>
        <Link to="/catalogue">
          <button className="btn-secondary" style={{ marginTop: 10 }}>
            Continuer mes achats
          </button>
        </Link>
      </div>
    </div>
  )
}
