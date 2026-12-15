import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'

/** Si no hay sesión, redirige al login (el back igual responde 401). */
export default function RutaProtegida() {
  const { usuario, cargando } = useAuth()
  const location = useLocation()
  if (cargando) return null
  if (!usuario) return <Navigate to="/login" replace state={{ desde: location.pathname }} />
  return <Outlet />
}
