import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RutaProtegida from './auth/RutaProtegida.jsx'
import LoginPage from './pages/LoginPage.jsx'

// El módulo del examen vive en su propia carpeta y en su propia ruta.

const ReservasLayout = lazy(() => import('./modules/reservas-cancha/ReservasLayout.jsx'))
const ReservasListPage = lazy(() => import('./modules/reservas-cancha/ReservasListPage.jsx'))
const ReservaFormPage = lazy(() => import('./modules/reservas-cancha/ReservaFormPage.jsx'))

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RutaProtegida />}>
          <Route path="/" element={<Navigate to="/reservas-cancha" replace />} />

          {/* TEMA 14 · DESIGN-2 */}
          <Route path="/reservas-cancha" element={<ReservasLayout />}>
            <Route index element={<ReservasListPage />} />
            <Route path="nueva" element={<ReservaFormPage />} />
            <Route path=":id/editar" element={<ReservaFormPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
