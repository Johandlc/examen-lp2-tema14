import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useAuth } from '../../auth/AuthContext.jsx'

/** Shell del Tema 14 con el DESIGN-2: nav de dos niveles sobre blanco, sin sombras. */
export default function ReservasLayout() {
  const { usuario, logout, esAdmin } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [cuenta, setCuenta] = useState(false)

  const buscar = (e) => {
    const q = e.target.value
    navigate(q ? `/reservas-cancha?q=${encodeURIComponent(q)}#reservas` : '/reservas-cancha', { replace: true })
  }

  const link = ({ isActive }) =>
    `text-base font-medium transition-colors ${isActive ? 'text-obsidian underline underline-offset-8' : 'text-obsidian hover:text-steel'}`

  return (
    <div className="theme-gallery min-h-screen font-sans">
      {/* Barra utilitaria */}
      <div className="bg-mist">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-9 text-xs text-obsidian">
          <span>Complejo deportivo · Quito · 06:00 – 23:00</span>
          <div className="flex items-center gap-3">
            <a href="/reservas-cancha#agenda" className="hover:text-steel">Agenda</a>
            <span className="text-faint">|</span>
            <span>Ayuda</span>
            <span className="text-faint">|</span>
            <button onClick={logout} className="hover:text-steel">Cerrar sesión</button>
          </div>
        </div>
      </div>

      {/* Navegación principal */}
      <header className="sticky top-0 z-40 bg-paper">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-9">
          <Link to="/reservas-cancha" aria-label="Inicio de reservas" className="flex items-center gap-2">
            <svg width="34" height="22" viewBox="0 0 34 22" fill="none" stroke="#111" strokeWidth="2">
              <rect x="1" y="1" width="32" height="20" />
              <path d="M17 1v20" /><circle cx="17" cy="11" r="4" />
              <path d="M1 7h4v8H1M33 7h-4v8h4" />
            </svg>
            <span className="font-futura text-xl uppercase leading-none tracking-wide">Sintético</span>
          </Link>

          <nav className="mx-auto hidden items-center gap-6 md:flex">
            <NavLink to="/reservas-cancha" end className={link}>Reservas</NavLink>
            <NavLink to="/reservas-cancha/nueva" className={link}>Nueva reserva</NavLink>
            <a href="/reservas-cancha#agenda" className="text-base font-medium hover:text-steel">Agenda</a>
            <a href="/reservas-cancha#canchas" className="text-base font-medium hover:text-steel">Canchas</a>
          </nav>

          <label className="ml-auto flex w-full max-w-[200px] items-center gap-2 rounded-3xl bg-mist px-3 py-1.5 md:ml-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#707072" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <input defaultValue={params.get('q') || ''} onChange={buscar} placeholder="Buscar" aria-label="Buscar reservas"
              className="w-full bg-transparent text-base text-obsidian placeholder:text-steel outline-none" />
          </label>
          <Link to="/reservas-cancha/nueva" aria-label="Nueva reserva" title="Nueva reserva" className="hidden sm:block">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="1.6"><rect x="3" y="5" width="18" height="16" /><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></svg>
          </Link>

          {/* Cuenta */}
          <div className="relative">
            <button onClick={() => setCuenta((c) => !c)} aria-label="Cuenta" className="grid size-9 place-items-center rounded-full bg-mist text-sm font-medium uppercase hover:bg-concrete">
              {usuario?.username?.[0]}
            </button>
            <AnimatePresence>
              {cuenta && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 top-12 w-56 border border-concrete bg-paper p-4 text-sm">
                  <p className="font-medium">{usuario?.username}</p>
                  <p className="text-steel">Rol {usuario?.rol} · {esAdmin ? 'puede eliminar' : 'no puede eliminar'}</p>
                  <button onClick={logout} className="mt-4 w-full rounded-[30px] bg-obsidian px-4 py-2 font-medium text-paper hover:opacity-80">Cerrar sesión</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <Outlet />

      {/* Footer */}
      <footer className="border-t border-concrete">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-9 py-12 sm:grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto]">
          {[
            ['Recursos', ['Cómo reservar', 'Tarifas por hora', 'Reglamento de uso']],
            ['Ayuda', ['Cambios y cancelaciones', 'Formas de pago', 'Contacto']],
            ['Complejo', ['Acerca de', 'Torneos barriales', 'Escuela de fútbol']],
            ['Horarios', ['Lunes a domingo', '06:00 – 23:00', 'Feriados abiertos']],
          ].map(([titulo, items]) => (
            <div key={titulo}>
              <h4 className="mb-4 text-base font-medium">{titulo}</h4>
              <ul className="space-y-3">
                {items.map((i) => <li key={i} className="text-base text-steel">{i}</li>)}
              </ul>
            </div>
          ))}
          <p className="text-xs text-steel">Quito, Ecuador</p>
        </div>
        <p className="mx-auto max-w-[1440px] px-9 pb-8 text-xs text-steel">Examen final LP2 · Tema 14 · Alquiler de canchas sintéticas</p>
      </footer>
    </div>
  )
}
