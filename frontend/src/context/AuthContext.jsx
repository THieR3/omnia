import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)
const STORAGE_KEY = 'omnia_user_id'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedId = localStorage.getItem(STORAGE_KEY)
    if (!storedId) {
      setLoading(false)
      return
    }
    api
      .getUser(storedId)
      .then(setUser)
      .catch(() => localStorage.removeItem(STORAGE_KEY))
      .finally(() => setLoading(false))
  }, [])

  const login = async (telephone, password) => {
    const utilisateur = await api.login(telephone, password)
    localStorage.setItem(STORAGE_KEY, utilisateur.id)
    setUser(utilisateur)
    return utilisateur
  }

  const register = async (payload) => {
    const utilisateur = await api.createUser(payload)
    localStorage.setItem(STORAGE_KEY, utilisateur.id)
    setUser(utilisateur)
    return utilisateur
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
