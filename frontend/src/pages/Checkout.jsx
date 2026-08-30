import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { api } from '../api/client'
import { formatFcfa } from '../utils/format'

const METHODS = [
  { id: 'Wave', label: 'Wave', color: '#1DC8F2', short: 'W' },
  { id: 'Orange Money', label: 'Orange Money', color: '#FF7900', short: 'OM' },
]

export default function Checkout() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [method, setMethod] = useState('Wave')
  const [error, setError] = useState('')
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    api.getOrder(orderId).then(setOrder).catch((err) => setError(err.message))
  }, [orderId])

  if (!order) {
    return (
      <div className="app-shell">
        <Header showBack title="Paiement" />
        {error ? <div className="page"><div className="error-banner">{error}</div></div> : <p className="center-message">Chargement…</p>}
      </div>
    )
  }

  const total = order.cout_total + order.cout_livraison

  const handlePay = async () => {
    setPaying(true)
    setError('')
    try {
      await api.initiatePayment(orderId, method)
      navigate(`/confirmation/${orderId}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setPaying(false)
    }
  }

  return (
    <div className="app-shell">
      <Header showBack title="Paiement sécurisé" />
      <div className="page">
        <p className="section-title">Récapitulatif</p>
        <div className="card">
          <div className="summary-row">
            <span>{order.produit_nom} × {order.quantite_commandee}</span>
            <span>{formatFcfa(order.cout_total)}</span>
          </div>
          <div className="summary-row">
            <span>Livraison collecte de nuit</span>
            <span>{formatFcfa(order.cout_livraison)}</span>
          </div>
          <div className="summary-row total">
            <span>Total à payer</span>
            <span>{formatFcfa(total)}</span>
          </div>
        </div>

        <p className="section-title" style={{ marginTop: 20 }}>Moyen de paiement</p>
        {METHODS.map((m) => (
          <div
            key={m.id}
            className={`payment-option ${method === m.id ? 'selected' : ''}`}
            onClick={() => setMethod(m.id)}
          >
            <span className="payment-logo" style={{ background: m.color }}>{m.short}</span>
            <span style={{ fontWeight: 600, flex: 1 }}>{m.label}</span>
            <span>{method === m.id ? '●' : '○'}</span>
          </div>
        ))}

        <div className="escrow-note">
          <span>🔒</span>
          <span>
            Vos fonds sont sécurisés en séquestre sur Omnia. Le producteur n'est payé
            qu'après votre confirmation de réception de la commande.
          </span>
        </div>

        {error && <div className="error-banner" style={{ marginTop: 14 }}>{error}</div>}
      </div>

      <div className="sticky-footer">
        <button className="btn-primary" onClick={handlePay} disabled={paying}>
          {paying ? 'Paiement en cours…' : `Payer ${formatFcfa(total)}`}
        </button>
      </div>
    </div>
  )
}
