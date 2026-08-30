import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Header from '../components/Header'
import Timeline from '../components/Timeline'
import { api } from '../api/client'
import { formatFcfa } from '../utils/format'

const STATUS_RANK = {
  en_attente: 0,
  paye_sequestre: 1,
  collecte_programmee: 2,
  en_transit_nuit: 3,
  arrivee_entrepot: 4,
  livre_fonds_liberes: 5,
  annulee: -1,
}

function stateFor(rank, threshold) {
  if (rank > threshold) return 'done'
  if (rank === threshold) return 'current'
  return ''
}

function buildSteps(order) {
  const rank = STATUS_RANK[order.statut] ?? 0
  return [
    {
      title: 'Commande reçue / paiement sécurisé',
      time: order.created_at,
      state: rank >= 1 ? 'done' : 'current',
    },
    {
      title: 'Collecte chez le producteur',
      time: order.timeline.collecte_reelle || order.timeline.collecte_prevue,
      state: stateFor(rank, 2),
    },
    {
      title: 'Transport de nuit vers Dakar',
      time: order.timeline.depart_transit,
      state: stateFor(rank, 3),
    },
    {
      title: "Arrivée à l'entrepôt de Dakar",
      time: order.timeline.arrivee_entrepot,
      state: stateFor(rank, 4),
    },
    {
      title: 'Réception confirmée et fonds libérés',
      time: order.timeline.reception_confirmee,
      state: rank >= 5 ? 'done' : rank === 4 ? '' : '',
    },
  ]
}

const NEXT_STEP = {
  paye_sequestre: { label: 'Programmer la collecte', statut: 'collecte_programmee' },
  collecte_programmee: { label: 'Démarrer le transport de nuit', statut: 'en_transit_nuit' },
  en_transit_nuit: { label: "Marquer l'arrivée à l'entrepôt", statut: 'arrivee_entrepot' },
}

export default function OrderTracking() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(() => {
    return api.getOrder(orderId).then(setOrder).catch((err) => setError(err.message))
  }, [orderId])

  useEffect(() => {
    refresh()
  }, [refresh])

  if (!order) {
    return (
      <div className="app-shell">
        <Header showBack title="Suivi de livraison" />
        {error ? <div className="page"><div className="error-banner">{error}</div></div> : <p className="center-message">Chargement…</p>}
      </div>
    )
  }

  const handleAdvance = async (statut) => {
    setBusy(true)
    setError('')
    try {
      await api.updateOrderStatus(orderId, statut)
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleConfirmReception = async () => {
    setBusy(true)
    setError('')
    try {
      await api.confirmReception(orderId)
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const nextStep = NEXT_STEP[order.statut]

  return (
    <div className="app-shell">
      <Header showBack title="Suivi de livraison" />
      <div className="page">
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="summary-row">
            <span>{order.produit_nom} × {order.quantite_commandee}</span>
            <span className="status-pill">{order.statut}</span>
          </div>
        </div>

        <Timeline steps={buildSteps(order)} />

        {error && <div className="error-banner">{error}</div>}

        {order.statut === 'arrivee_entrepot' && (
          <button className="btn-primary" onClick={handleConfirmReception} disabled={busy}>
            {busy ? 'Confirmation…' : 'Confirmer la réception'}
          </button>
        )}

        {order.statut === 'livre_fonds_liberes' && (
          <div className="escrow-note">
            <span>✅</span>
            <span>
              Réception confirmée — {formatFcfa(order.prix_unitaire_omnia * order.quantite_commandee)}{' '}
              ont été libérés au producteur.
            </span>
          </div>
        )}

        {nextStep && (
          <>
            <p className="muted" style={{ marginTop: 20, marginBottom: 8 }}>
              Simulation logistique (démo — normalement déclenchée par le transporteur Omnia)
            </p>
            <button className="btn-secondary" onClick={() => handleAdvance(nextStep.statut)} disabled={busy}>
              {busy ? 'Mise à jour…' : nextStep.label}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
