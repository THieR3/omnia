import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatFcfa, initials } from '../utils/format'
import { ROLE_LABELS } from '../utils/roles'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  const isAcheteur = user?.role === 'acheteur_pro'

  useEffect(() => {
    if (!user || !isAcheteur) return
    api.getBuyerStats(user.id).then(setStats).catch((err) => setError(err.message))
  }, [user, isAcheteur])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <div className="profile-header">
        {user?.photo_url ? (
          <img src={user.photo_url} alt={user.nom} className="profile-avatar" style={{ objectFit: 'cover' }} />
        ) : (
          <div className="profile-avatar">{initials(user?.nom)}</div>
        )}
        <div style={{ fontWeight: 700, fontSize: 17 }}>{user?.nom}</div>
        <div style={{ fontSize: 12.5, opacity: 0.85 }}>
          {ROLE_LABELS[user?.role] || 'Utilisateur'} · {user?.region}
          {user?.est_verifie && ' · ✅ Vérifié'}
        </div>
      </div>

      {isAcheteur ? (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value">{stats?.nombre_commandes_livrees ?? '—'}</div>
            <div className="stat-label">Commandes livrées</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats ? formatFcfa(stats.total_economise) : '—'}</div>
            <div className="stat-label">Économies réalisées</div>
          </div>
        </div>
      ) : (
        <div className="stat-grid" style={{ gridTemplateColumns: '1fr' }}>
          <div className="stat-card">
            <div className="stat-value">{formatFcfa(user?.solde)}</div>
            <div className="stat-label">Solde disponible (fonds libérés)</div>
          </div>
        </div>
      )}

      <div className="page">
        {error && <div className="error-banner">{error}</div>}

        {isAcheteur && (
          <>
            <p className="section-title" style={{ marginTop: 12 }}>Producteurs suivis</p>
            <div className="card">
              {!stats || stats.producteurs_suivis.length === 0 ? (
                <p className="muted">
                  Vos producteurs favoris apparaîtront ici après votre première commande livrée.
                </p>
              ) : (
                stats.producteurs_suivis.map((producteur) => (
                  <div className="producer-row" key={producteur.id}>
                    {producteur.photo_url ? (
                      <img src={producteur.photo_url} alt={producteur.nom} className="producer-avatar" style={{ objectFit: 'cover' }} />
                    ) : (
                      <div className="producer-avatar">{initials(producteur.nom)}</div>
                    )}
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{producteur.nom}</div>
                      <div className="muted">📍 {producteur.region}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        <button className="btn-secondary" style={{ marginTop: 24 }} onClick={handleLogout}>
          Se déconnecter
        </button>
      </div>
      <BottomNav />
    </div>
  )
}
