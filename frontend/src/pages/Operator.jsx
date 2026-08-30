import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { formatDateTime, formatFcfa } from '../utils/format'
import { ROLE_LABELS } from '../utils/roles'
import logo from '../assets/logo.jpeg'

export default function Operator() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [users, setUsers] = useState([])
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.getUsers(),
      api.getProducts({ tous: 'true' }),
      api.getOrders(),
    ])
      .then(([u, p, o]) => {
        setUsers(u)
        setProducts(p)
        setOrders(o)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <div className="omnia-brand">
          <span className="omnia-logo">
            <img src={logo} alt="" />
          </span>
          Omnia — Espace opérateur
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 13 }}>{user?.nom}</span>
          <button className="admin-logout" onClick={handleLogout}>Se déconnecter</button>
        </div>
      </div>

      <div className="admin-body">
        {error && <div className="error-banner">{error}</div>}

        <div className="admin-summary-row">
          <div className="admin-summary-card">
            <div className="admin-summary-value">{users.length}</div>
            <div className="admin-summary-label">Utilisateurs</div>
          </div>
          <div className="admin-summary-card">
            <div className="admin-summary-value">{products.length}</div>
            <div className="admin-summary-label">Produits</div>
          </div>
          <div className="admin-summary-card">
            <div className="admin-summary-value">{orders.length}</div>
            <div className="admin-summary-label">Commandes</div>
          </div>
          <div className="admin-summary-card">
            <div className="admin-summary-value">
              {orders.filter((o) => o.statut === 'livre_fonds_liberes').length}
            </div>
            <div className="admin-summary-label">Livraisons terminées</div>
          </div>
        </div>

        {loading ? (
          <p className="center-message">Chargement des données…</p>
        ) : (
          <>
            <section className="admin-section">
              <div className="admin-section-title">Utilisateurs ({users.length})</div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Rôle</th>
                      <th>Téléphone</th>
                      <th>Région</th>
                      <th>Vérifié</th>
                      <th>Solde</th>
                      <th>Créé le</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.nom}</td>
                        <td>{ROLE_LABELS[u.role] || u.role}</td>
                        <td>{u.telephone}</td>
                        <td>{u.region}</td>
                        <td>
                          <span className={`admin-pill ${u.est_verifie ? '' : 'muted-pill'}`}>
                            {u.est_verifie ? 'Vérifié' : 'Non vérifié'}
                          </span>
                        </td>
                        <td>{formatFcfa(u.solde)}</td>
                        <td>{formatDateTime(u.created_at) || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="admin-section">
              <div className="admin-section-title">Produits ({products.length})</div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Producteur</th>
                      <th>Région</th>
                      <th>Prix Omnia</th>
                      <th>Prix marché</th>
                      <th>Économie</th>
                      <th>Stock</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.nom}</td>
                        <td>{p.producteur_nom}</td>
                        <td>{p.region_origine}</td>
                        <td>{formatFcfa(p.prix_omnia)}/{p.unite}</td>
                        <td>{formatFcfa(p.prix_marche)}</td>
                        <td>{p.pourcentage_economie}%</td>
                        <td>{p.quantite_disponible} {p.unite}</td>
                        <td>
                          <span className={`admin-pill ${p.est_actif ? '' : 'muted-pill'}`}>
                            {p.est_actif ? 'Actif' : 'Inactif'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="admin-section">
              <div className="admin-section-title">Commandes &amp; livraisons ({orders.length})</div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Produit</th>
                      <th>Acheteur</th>
                      <th>Quantité</th>
                      <th>Total</th>
                      <th>Paiement</th>
                      <th>Statut</th>
                      <th>Collecte prévue</th>
                      <th>Livraison prévue</th>
                      <th>Créée le</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td>{o.produit_nom}</td>
                        <td>{o.acheteur_nom}</td>
                        <td>{o.quantite_commandee}</td>
                        <td>{formatFcfa(o.cout_total + o.cout_livraison)}</td>
                        <td>{o.methode_paiement || '—'}</td>
                        <td><span className="admin-pill">{o.statut}</span></td>
                        <td>{formatDateTime(o.timeline.collecte_prevue) || '—'}</td>
                        <td>{formatDateTime(o.timeline.livraison_prevue) || '—'}</td>
                        <td>{formatDateTime(o.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
