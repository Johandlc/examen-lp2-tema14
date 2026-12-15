import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { http, onNoAutenticado } from '../api/http.js'

const AuthContext = createContext(null)

/** Guarda quién inició sesión (username y rol) usando la HttpSession del back. */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    onNoAutenticado(() => setUsuario(null))
    http('/api/v1/auth/me')
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false))
  }, [])

  const login = useCallback(async (username, password) => {
    const u = await http('/api/v1/auth/login', { method: 'POST', body: { username, password } })
    setUsuario(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    try {
      await http('/api/v1/auth/logout', { method: 'POST' })
    } finally {
      setUsuario(null)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, logout, esAdmin: usuario?.rol === 'ADMIN' }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
