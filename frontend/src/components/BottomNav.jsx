import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ITEMS_BY_ROLE = {
  acheteur_pro: [
    { to: '/catalogue', icon: '🏪', label: 'Catalogue' },
    { to: '/commandes', icon: '🚚', label: 'Commandes' },
    { to: '/profil', icon: '👤', label: 'Profil' },
  ],
  producteur: [
    { to: '/espace-producteur', icon: '🌾', label: 'Mes produits' },
    { to: '/profil', icon: '👤', label: 'Profil' },
  ],
}

export default function BottomNav() {
  const { user } = useAuth()
  const items = ITEMS_BY_ROLE[user?.role] || ITEMS_BY_ROLE.acheteur_pro

  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          <span className="nav-icon">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
