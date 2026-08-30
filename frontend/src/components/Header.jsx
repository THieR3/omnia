import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.jpeg'

export default function Header({ title, showBack = false }) {
  const navigate = useNavigate()

  return (
    <header className="omnia-header">
      {showBack ? (
        <button className="omnia-header-back" onClick={() => navigate(-1)} aria-label="Retour">
          ←
        </button>
      ) : (
        <div className="omnia-brand">
          <span className="omnia-logo">
            <img src={logo} alt="" />
          </span>
          Omnia
        </div>
      )}
      {title && <span className="omnia-header-title">{title}</span>}
      <span style={{ width: showBack ? 24 : 0 }} />
    </header>
  )
}
