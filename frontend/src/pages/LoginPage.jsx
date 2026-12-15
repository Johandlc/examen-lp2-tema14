import { lazy, Suspense, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../auth/AuthContext.jsx'
import { describirError } from '../api/http.js'

const Cancha3D = lazy(() => import('../modules/reservas-cancha/Cancha3D.jsx'))

/** Login del proyecto base con el DESIGN-2: mitad negra con la cancha 3D, mitad blanca con el formulario. */
export default function LoginPage() {
  const { usuario, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  if (usuario) return <Navigate to="/" replace />

  async function onSubmit(e) {
    e.preventDefault()
    setEnviando(true)
    setError(null)
    try {
      await login(username.trim(), password)
      navigate(location.state?.desde || '/', { replace: true })
    } catch (err) {
      setError(describirError(err).detalle)
    } finally {
      setEnviando(false)
    }
  }

  const rapido = (u, p) => { setUsername(u); setPassword(p) }

  return (
    <main className="theme-gallery grid min-h-screen font-sans lg:grid-cols-[1.15fr_1fr]">
      <section className="relative hidden overflow-hidden bg-obsidian text-paper lg:block">
        <div className="absolute inset-x-0 top-0 h-[64%]"><Suspense fallback={null}><Cancha3D centrado /></Suspense></div>
        <div className="absolute bottom-12 left-12 right-12">
          <p className="text-base">Tema 14 · Examen final LP2</p>
          <h1 className="mt-3 font-futura text-[76px] uppercase leading-none">Reserva.<br />Juega.</h1>
          <p className="mt-4 max-w-md text-base text-faint">Alquiler de canchas sintéticas por hora. Spring Boot, PostgreSQL, REST, SOAP y React.</p>
        </div>
      </section>

      <section className="flex items-center justify-center p-8">
        <motion.form onSubmit={onSubmit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-sm">
          <svg width="44" height="28" viewBox="0 0 34 22" fill="none" stroke="#111" strokeWidth="2"><rect x="1" y="1" width="32" height="20" /><path d="M17 1v20" /><circle cx="17" cy="11" r="4" /><path d="M1 7h4v8H1M33 7h-4v8h4" /></svg>
          <h2 className="mt-8 text-2xl font-medium leading-tight">Inicia sesión para reservar</h2>
          <p className="mt-1 text-base text-steel">Usa un usuario del proyecto base.</p>

          <input aria-label="Usuario" placeholder="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username"
            className="mt-8 w-full border border-concrete px-4 py-3.5 text-base outline-none focus:border-obsidian" />
          <input aria-label="Clave" placeholder="Clave" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
            className="mt-3 w-full border border-concrete px-4 py-3.5 text-base outline-none focus:border-obsidian" />

          {error && <p role="alert" className="mt-4 border-l-2 border-obsidian bg-mist px-3 py-2 text-sm">{error}</p>}

          <button disabled={enviando || !username || !password}
            className="mt-6 w-full rounded-[30px] bg-obsidian px-6 py-3 text-base font-medium text-paper transition-opacity hover:opacity-80 disabled:opacity-25">
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>

          <p className="mt-10 text-xs text-steel">Usuarios de prueba</p>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => rapido('admin', 'admin123')} className="rounded-[30px] bg-mist px-4 py-1.5 text-sm font-medium hover:bg-concrete">admin · ADMIN</button>
            <button type="button" onClick={() => rapido('operador', 'oper123')} className="rounded-[30px] bg-mist px-4 py-1.5 text-sm font-medium hover:bg-concrete">operador · OPERADOR</button>
          </div>
        </motion.form>
      </section>
    </main>
  )
}
