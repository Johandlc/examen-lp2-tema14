import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { reservasApi } from './reservasApi.js'
import { describirError } from '../../api/http.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useTabla } from '../../lib/useTabla.js'
import { useToasts } from '../../lib/useToasts.js'
import { descargarCsv } from '../../lib/csv.js'
import AgendaCanchas from './AgendaCanchas.jsx'
import Toasts from './Toasts.jsx'

const Cancha3D = lazy(() => import('./Cancha3D.jsx'))
const hora = (h) => String(h).padStart(2, '0') + ':00'
const dinero = (n) => `$${Number(n).toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/** RF2: listado de reserva_cancha con el nombre de la cancha relacionada. */
export default function ReservasListPage() {
  const { esAdmin } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const q = (params.get('q') || '').toLowerCase()
  const { toasts, toast } = useToasts()

  const [reservas, setReservas] = useState([])
  const [canchas, setCanchas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [estado, setEstado] = useState('TODAS')
  const [aviso, setAviso] = useState(null)
  const [confirmar, setConfirmar] = useState(null) // { tipo: 'eliminar' | 'cancelar', reserva }
  const [version, setVersion] = useState(0)        // fuerza recarga de la agenda
  const [ocupacion, setOcupacion] = useState({ pct: 0, fecha: '' })

  useEffect(() => {
    if (location.state?.aviso) {
      toast(location.state.aviso)
      navigate(location.pathname + location.search, { replace: true, state: null })
    }
    Promise.all([reservasApi.listar(), reservasApi.canchas()])
      .then(([r, c]) => { setReservas(r); setCanchas(c) })
      .catch((err) => setAviso(describirError(err)))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onOcupacion = useCallback((pct, fecha) => setOcupacion({ pct, fecha }), [])

  async function ejecutar() {
    const { tipo, reserva: r } = confirmar
    setConfirmar(null)
    setAviso(null)
    try {
      if (tipo === 'eliminar') {
        await reservasApi.eliminar(r.id)
        setReservas((rs) => rs.filter((x) => x.id !== r.id))
        toast(`Reserva ${r.codigo} eliminada`)
      } else {
        const actualizada = await reservasApi.cancelar(r.id)
        setReservas((rs) => rs.map((x) => (x.id === r.id ? actualizada : x)))
        toast(`Reserva ${r.codigo} cancelada`)
      }
      setVersion((v) => v + 1)
    } catch (err) {
      setAviso(describirError(err)) // 403 si el rol es OPERADOR, 409 si ya estaba cancelada
      document.getElementById('reservas')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const filtradas = useMemo(() => reservas.filter((r) =>
    (estado === 'TODAS' || r.estado === estado) &&
    (!q || [r.codigo, r.clienteNombre, r.canchaNombre, r.telefono].some((x) => x.toLowerCase().includes(q)))),
  [reservas, estado, q])

  const tabla = useTabla(filtradas, { porPagina: 8, ordenInicial: { campo: 'fecha', dir: 'asc' } })

  const activas = reservas.filter((r) => r.estado === 'RESERVADA')
  const ingresos = activas.reduce((s, r) => s + Number(r.precioHora), 0)
  const activasPorCancha = (id) => activas.filter((r) => r.canchaId === id).length

  function exportar() {
    descargarCsv('reservas-cancha.csv',
      [['codigo', 'Código'], ['clienteNombre', 'Cliente'], ['telefono', 'Teléfono'], ['canchaNombre', 'Cancha'], ['fecha', 'Fecha'], ['hora', 'Hora'], ['estado', 'Estado'], ['precioHora', 'Precio']],
      filtradas)
    toast('CSV descargado')
  }

  return (
    <>
      {/* Hero editorial oscuro con la cancha 3D como "producto" */}
      <section className="relative h-[min(88vh,820px)] min-h-[560px] overflow-hidden bg-obsidian text-paper">
        <div className="absolute inset-0"><Suspense fallback={null}><Cancha3D /></Suspense></div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }}
          className="absolute bottom-12 left-9 max-w-xl">
          <p className="text-base">Alquiler de canchas sintéticas</p>
          <h1 className="mt-3 font-futura text-[52px] uppercase leading-none sm:text-[76px]">Tu cancha.<br />Tu hora.</h1>
          <p className="mt-4 text-base">Una cancha, una sola reserva por fecha y hora. De 06:00 a 22:00.</p>
          <Link to="/reservas-cancha/nueva" className="mt-6 inline-block rounded-[30px] bg-paper px-6 py-2 text-base font-medium text-obsidian transition-opacity hover:opacity-80">
            Reservar ahora
          </Link>
        </motion.div>
      </section>

      {/* Indicadores */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-2 border-b border-concrete px-9 lg:grid-cols-4">
        {[
          ['Reservas activas', cargando ? '—' : activas.length],
          ['Canceladas', cargando ? '—' : reservas.length - activas.length],
          ['Ingresos proyectados', cargando ? '—' : dinero(ingresos)],
          [`Ocupación ${ocupacion.fecha ? ocupacion.fecha.slice(5).split('-').reverse().join('/') : ''}`, `${ocupacion.pct}%`],
        ].map(([t, v], i) => (
          <motion.div key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }}
            className={`py-8 ${i > 0 ? 'lg:border-l lg:border-concrete lg:pl-8' : ''}`}>
            <p className="text-sm text-steel">{t}</p>
            <p className="mt-2 text-[40px] font-medium leading-none tracking-tight">{v}</p>
          </motion.div>
        ))}
      </section>

      {/* Canchas (tabla relacionada) */}
      <section id="canchas" className="mx-auto max-w-[1440px] px-9 pt-12">
        <h2 className="text-2xl font-medium leading-tight">Nuestras canchas</h2>
        <div className="no-scrollbar mt-6 flex snap-x gap-3 overflow-x-auto pb-2">
          {canchas.map((c, i) => (
            <motion.article key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.06 }}
              className="group w-[300px] shrink-0 snap-start">
              <Link to={`/reservas-cancha/nueva?canchaId=${c.id}`} className="block">
                <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                  <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105"><MiniCancha seed={i} /></div>
                  <span className="absolute bottom-3 left-3 rounded-[30px] bg-obsidian px-3 py-1 text-xs font-medium text-paper">{c.nombre}</span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <p className="text-base font-medium">{dinero(c.precioHora)} / hora</p>
                  <p className="text-sm text-steel">{activasPorCancha(c.id)} {activasPorCancha(c.id) === 1 ? 'reservada' : 'reservadas'}</p>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      <AgendaCanchas canchas={canchas} version={version} onOcupacion={onOcupacion} />

      {/* Reservas */}
      <section id="reservas" className="mx-auto max-w-[1440px] px-9 py-16">
        <div className="flex flex-wrap items-end gap-4 border-b border-concrete pb-4">
          <div>
            <h2 className="text-2xl font-medium leading-tight">Reservas</h2>
            <p className="mt-1 text-sm text-steel">{cargando ? 'Cargando…' : `${tabla.total} resultados${q ? ` para “${q}”` : ''}`}</p>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            {['TODAS', 'RESERVADA', 'CANCELADA'].map((e) => (
              <button key={e} onClick={() => { setEstado(e); tabla.setPagina(1) }}
                className={`rounded-[30px] px-4 py-1.5 text-sm font-medium transition-colors ${estado === e ? 'bg-obsidian text-paper' : 'bg-mist text-obsidian hover:bg-concrete'}`}>
                {e === 'TODAS' ? 'Todas' : e.charAt(0) + e.slice(1).toLowerCase() + 's'}
              </button>
            ))}
            <button onClick={exportar} className="rounded-[30px] bg-mist px-4 py-1.5 text-sm font-medium hover:bg-concrete">Exportar CSV</button>
          </div>
        </div>

        <Aviso aviso={aviso} onCerrar={() => setAviso(null)} />

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-base">
            <thead>
              <tr className="text-sm text-steel">
                {[['codigo', 'Código'], ['clienteNombre', 'Cliente'], ['telefono', 'Teléfono'], ['canchaNombre', 'Cancha'], ['fecha', 'Fecha'], ['hora', 'Hora'], ['estado', 'Estado']].map(([c, t]) => (
                  <th key={c} className="py-4 pr-4 font-normal">
                    <button onClick={() => tabla.ordenarPor(c)} className="inline-flex items-center gap-1 hover:text-obsidian">
                      {t}<span className="w-3 text-obsidian">{tabla.orden.campo === c ? (tabla.orden.dir === 'asc' ? '↑' : '↓') : ''}</span>
                    </button>
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false} mode="popLayout">
                {tabla.visibles.map((r) => (
                  <motion.tr key={r.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-t border-concrete">
                    <td className="py-4 pr-4 font-medium">{r.codigo}</td>
                    <td className="py-4 pr-4">{r.clienteNombre}</td>
                    <td className="py-4 pr-4 text-steel">{r.telefono}</td>
                    <td className="py-4 pr-4">{r.canchaNombre}</td>
                    <td className="py-4 pr-4 text-steel">{r.fecha}</td>
                    <td className="py-4 pr-4 text-steel">{hora(r.hora)}</td>
                    <td className="py-4 pr-4">
                      <span className={`rounded-[30px] px-3 py-1 text-xs font-medium ${r.estado === 'RESERVADA' ? 'bg-obsidian text-paper' : 'bg-mist text-steel'}`}>{r.estado}</span>
                    </td>
                    <td className="whitespace-nowrap py-4 text-right">
                      <Link to={`/reservas-cancha/${r.id}/editar`} className="font-medium underline-offset-4 hover:underline">Editar</Link>
                      {r.estado === 'RESERVADA' && (
                        <button onClick={() => setConfirmar({ tipo: 'cancelar', reserva: r })} className="ml-5 underline-offset-4 hover:underline">Cancelar</button>
                      )}
                      <button onClick={() => setConfirmar({ tipo: 'eliminar', reserva: r })} title={esAdmin ? 'Eliminar' : 'Solo ADMIN puede eliminar (el back responde 403)'}
                        className="ml-5 text-steel underline-offset-4 hover:text-obsidian hover:underline">Eliminar</button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {!cargando && tabla.total === 0 && <p className="border-t border-concrete py-16 text-center text-steel">No hay reservas que mostrar.</p>}
        </div>

        {tabla.totalPaginas > 1 && (
          <div className="mt-6 flex items-center justify-between border-t border-concrete pt-6 text-sm">
            <span className="text-steel">Página {tabla.pagina} de {tabla.totalPaginas}</span>
            <div className="flex gap-2">
              <button disabled={tabla.pagina === 1} onClick={() => tabla.setPagina(tabla.pagina - 1)} className="rounded-[30px] bg-mist px-4 py-1.5 font-medium hover:bg-concrete disabled:opacity-30">Anterior</button>
              {Array.from({ length: tabla.totalPaginas }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => tabla.setPagina(p)} className={`size-8 rounded-full font-medium ${p === tabla.pagina ? 'bg-obsidian text-paper' : 'hover:bg-mist'}`}>{p}</button>
              ))}
              <button disabled={tabla.pagina === tabla.totalPaginas} onClick={() => tabla.setPagina(tabla.pagina + 1)} className="rounded-[30px] bg-mist px-4 py-1.5 font-medium hover:bg-concrete disabled:opacity-30">Siguiente</button>
            </div>
          </div>
        )}
      </section>

      <Confirmar accion={confirmar} esAdmin={esAdmin} onCancelar={() => setConfirmar(null)} onConfirmar={ejecutar} />
      <Toasts toasts={toasts} />
    </>
  )
}

/** Ilustración plana de la cancha para las tarjetas (sin fotos externas). */
function MiniCancha({ seed }) {
  const verdes = ['#2c8a45', '#2f9149', '#277d3e', '#33994e', '#2a8541']
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full p-8" aria-hidden>
      <g transform={`rotate(${-8 + seed * 4} 200 150)`}>
        <rect x="40" y="55" width="320" height="190" fill={verdes[seed % 5]} />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={40 + i * 40} y="55" width="20" height="190" fill="#fff" opacity="0.05" />)}
        <g fill="none" stroke="#fff" strokeWidth="2.5">
          <rect x="52" y="67" width="296" height="166" />
          <path d="M200 67v166" /><circle cx="200" cy="150" r="24" />
          <rect x="52" y="115" width="38" height="70" /><rect x="310" y="115" width="38" height="70" />
        </g>
      </g>
    </svg>
  )
}

/** Aviso de error del back (400/403/404/409) en el estilo del DESIGN-2. */
export function Aviso({ aviso, onCerrar }) {
  return (
    <AnimatePresence>
      {aviso && (
        <motion.div role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
          <div className="my-4 flex items-start gap-3 border-l-2 border-obsidian bg-mist px-4 py-3">
            <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-obsidian text-xs font-medium text-paper">!</span>
            <div>
              <p className="font-medium">{aviso.titulo}</p>
              {aviso.detalle && <p className="text-steel">{aviso.detalle}</p>}
            </div>
            <button onClick={onCerrar} aria-label="Cerrar aviso" className="ml-auto">✕</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Confirmar({ accion, esAdmin, onCancelar, onConfirmar }) {
  const r = accion?.reserva
  const eliminar = accion?.tipo === 'eliminar'
  return (
    <AnimatePresence>
      {accion && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-obsidian/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancelar}>
          <motion.div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}
            initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} className="w-full max-w-md bg-paper p-8">
            <h3 className="text-2xl font-medium leading-tight">{eliminar ? '¿Eliminar' : '¿Cancelar'} la reserva {r.codigo}?</h3>
            <p className="mt-2 text-steel">{r.clienteNombre} · {r.canchaNombre} · {r.fecha} {hora(r.hora)}</p>
            <p className="mt-3 text-sm">{eliminar ? 'El registro se borra de forma permanente.' : 'La reserva queda CANCELADA y el horario se libera.'}</p>
            {eliminar && !esAdmin && <p className="mt-3 border-l-2 border-obsidian bg-mist px-3 py-2 text-sm">Tu rol es OPERADOR: el back responderá 403.</p>}
            <div className="mt-8 flex justify-end gap-2">
              <button onClick={onCancelar} className="rounded-[30px] bg-mist px-5 py-2 font-medium hover:bg-concrete">Volver</button>
              <button onClick={onConfirmar} className="rounded-[30px] bg-obsidian px-5 py-2 font-medium text-paper hover:opacity-80">{eliminar ? 'Eliminar' : 'Cancelar reserva'}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
