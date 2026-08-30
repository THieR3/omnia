import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatDateTime, formatFcfa } from '../utils/format'

export default function Orders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    api
      .getOrders({ id_acheteur: user.id })
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  return (
    <div className="app-shell">
      <Header title="Mes commandes" />
      <div className="page">
        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="center-message">Chargement…</p>
        ) : orders.length === 0 ? (
          <p className="center-message">
            Vous n'avez pas encore de commande. Direction le catalogue !
          </p>
        ) : (
          orders.map((order) => (
            <Link
              key={order.id}
              to={
                order.statut === 'livre_fonds_liberes'
                  ? `/suivi/${order.id}`
                  : order.statut === 'en_attente'
                  ? `/paiement/${order.id}`
                  : `/suivi/${order.id}`
              }
              className="card"
              style={{ display: 'block', marginBottom: 12 }}
            >
              <div className="summary-row">
                <span style={{ fontWeight: 600, color: 'var(--omnia-ink)' }}>
                  {order.produit_nom}
                </span>
                <span className="status-pill">{order.statut}</span>
              </div>
              <div className="summary-row">
                <span>{formatDateTime(order.created_at)}</span>
                <span>{formatFcfa(order.cout_total + order.cout_livraison)}</span>
              </div>
            </Link>
          ))
        )}
      </div>
      <BottomNav />
    </div>
  )
}
