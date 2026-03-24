import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [role, setRole] = useState(localStorage.getItem('role') || 'Fleet Operator')
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem('mockAuth')))

  const login = (nextRole) => {
    setRole(nextRole)
    setIsLoggedIn(true)
    localStorage.setItem('role', nextRole)
    localStorage.setItem('mockAuth', '1')
  }

  const logout = () => {
    setIsLoggedIn(false)
    localStorage.removeItem('mockAuth')
  }

  const value = useMemo(() => ({ role, isLoggedIn, login, logout }), [role, isLoggedIn])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
