import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { homeRouteForRole } from './utils/roles'
import Login from './pages/Login'
import Register from './pages/Register'
import Catalog from './pages/Catalog'
import ProductDetail from './pages/ProductDetail'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import OrderTracking from './pages/OrderTracking'
import Orders from './pages/Orders'
import Profile from './pages/Profile'
import ProducerSpace from './pages/ProducerSpace'
import ProducerProfile from './pages/ProducerProfile'
import Operator from './pages/Operator'

function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="center-message">Chargement…</p>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeRouteForRole(user.role)} replace />
  }
  return children
}

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <p className="center-message">Chargement…</p>
  return <Navigate to={user ? homeRouteForRole(user.role) : '/login'} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/inscription" element={<Register />} />

      <Route
        path="/catalogue"
        element={<RequireAuth roles={['acheteur_pro']}><Catalog /></RequireAuth>}
      />
      <Route
        path="/produits/:id"
        element={<RequireAuth roles={['acheteur_pro']}><ProductDetail /></RequireAuth>}
      />
      <Route
        path="/paiement/:orderId"
        element={<RequireAuth roles={['acheteur_pro']}><Checkout /></RequireAuth>}
      />
      <Route
        path="/confirmation/:orderId"
        element={<RequireAuth roles={['acheteur_pro']}><OrderConfirmation /></RequireAuth>}
      />
      <Route
        path="/suivi/:orderId"
        element={<RequireAuth roles={['acheteur_pro']}><OrderTracking /></RequireAuth>}
      />
      <Route
        path="/commandes"
        element={<RequireAuth roles={['acheteur_pro']}><Orders /></RequireAuth>}
      />
      <Route
        path="/producteurs/:id"
        element={<RequireAuth roles={['acheteur_pro']}><ProducerProfile /></RequireAuth>}
      />

      <Route
        path="/espace-producteur"
        element={<RequireAuth roles={['producteur']}><ProducerSpace /></RequireAuth>}
      />

      <Route
        path="/operateur"
        element={<RequireAuth roles={['admin']}><Operator /></RequireAuth>}
      />

      <Route path="/profil" element={<RequireAuth><Profile /></RequireAuth>} />

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
