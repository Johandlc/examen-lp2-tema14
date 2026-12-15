import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { reservasApi } from './reservasApi.js'
import { RESERVA_VACIA, aDto, aFormulario, validarReserva } from './validarReserva.js'
import { useFormulario } from '../../lib/useFormulario.js'
import { describirError } from '../../api/http.js'
import { Aviso } from './ReservasListPage.jsx'

const dos = (n) => String(n).padStart(2, '0')

/** RF1 / RF3 / RF6: crear o editar una reserva con el select de canchas y la disponibilidad por horas. */
export default function ReservaFormPage() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // Desde la agenda o una tarjeta de cancha llegan cancha, fecha y hora en la URL.
  const form = useFormulario({
    ...RESERVA_VACIA,
    canchaId: params.get('canchaId') || '',
    fecha: params.get('fecha') || '',
    hora: params.get('hora') || '',
  }, validarReserva)
  const { valores, cambiar, tocar, errorDe, esValido, errores } = form
  const [canchas, setCanchas] = useState([])
  const [aviso, setAviso] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [sinValidarFront, setSinValidarFront] = useState(false)

  useEffect(() => {
    reservasApi.canchas().then(setCanchas).catch((err) => setAviso(describirError(err)))
    if (editando) {
      reservasApi.buscar(id).then((r) => form.cargar(aFormulario(r))).catch((err) => setAviso(describirError(err)))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function onSubmit(e) {
    e.preventDefault()
    setGuardando(true)
    setAviso(null)
    try {
      const dto = aDto(valores)
      const r = editando ? await reservasApi.actualizar(id, dto) : await reservasApi.crear(dto)
      navigate('/reservas-cancha', { state: { aviso: `Reserva ${r.codigo} ${editando ? 'actualizada' : 'creada'}` } })
    } catch (err) {
      if (err.status === 400) form.setErroresServidor(err.fieldErrors) // mensajes por campo del back
      setAviso(describirError(err))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setGuardando(false)
    }
  }

  const cancha = canchas.find((c) => String(c.id) === valores.canchaId)
  const puedeGuardar = !guardando && (esValido || sinValidarFront)
  const pendientes = Object.keys(errores).length

  return (
    <>
      <section className="bg-obsidian px-9 pb-10 pt-16 text-paper">
        <div className="mx-auto max-w-[1440px]">
          <Link to="/reservas-cancha" className="text-sm text-faint hover:text-paper">← Reservas</Link>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-4 font-futura text-[52px] uppercase leading-none sm:text-[76px]">
            {editando ? 'Editar reserva' : 'Nueva reserva'}
          </motion.h1>
          {/* Pasos */}
          <ol className="mt-8 flex flex-wrap gap-2 text-sm">
            {[['1', 'Cancha y fecha', valores.canchaId && valores.fecha], ['2', 'Hora libre', valores.hora && !errores.hora], ['3', 'Datos del cliente', !errores.clienteNombre && !errores.telefono && !errores.codigo]].map(([n, t, ok]) => (
              <li key={n} className={`flex items-center gap-2 rounded-[30px] px-4 py-1.5 font-medium transition-colors ${ok ? 'bg-paper text-obsidian' : 'bg-[#2a2a2a] text-faint'}`}>
                <span className={`grid size-5 place-items-center rounded-full text-xs ${ok ? 'bg-obsidian text-paper' : 'bg-[#3a3a3a]'}`}>{ok ? '✓' : n}</span>{t}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-12 px-9 py-12 lg:grid-cols-[1fr_380px]">
        <form onSubmit={onSubmit} noValidate>
          <Aviso aviso={aviso} onCerrar={() => setAviso(null)} />

          <h2 className="text-2xl font-medium leading-tight">1 · Cancha y fecha</h2>
          <div className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <Campo id="canchaId" label="Cancha" error={errorDe('canchaId')}>
              <select id="canchaId" name="canchaId" value={valores.canchaId} onChange={cambiar} onBlur={tocar} className={input(errorDe('canchaId'))}>
                <option value="">Selecciona una cancha</option>
                {canchas.map((c) => <option key={c.id} value={c.id}>{c.nombre} — ${Number(c.precioHora).toFixed(2)}/h</option>)}
              </select>
            </Campo>
            <Campo id="fecha" label="Fecha" error={errorDe('fecha')}>
              <input id="fecha" type="date" name="fecha" value={valores.fecha} onChange={cambiar} onBlur={tocar} className={input(errorDe('fecha'))} />
            </Campo>
          </div>

          <h2 className="mt-10 text-2xl font-medium leading-tight">2 · Hora</h2>
          <div className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-[180px_1fr]">
            <Campo id="hora" label="Hora" error={errorDe('hora')} ayuda="Entre 6 y 22">
              <input id="hora" type="number" name="hora" value={valores.hora} onChange={cambiar} onBlur={tocar} placeholder="18" className={input(errorDe('hora'))} />
            </Campo>
            <HorasDisponibles canchaId={valores.canchaId} fecha={valores.fecha} hora={valores.hora} codigoPropio={valores.codigo}
              onElegir={(h) => cambiar({ target: { name: 'hora', value: String(h) } })} />
          </div>

          <h2 className="mt-10 text-2xl font-medium leading-tight">3 · Datos de la reserva</h2>
          <div className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <Campo id="codigo" label="Código" error={errorDe('codigo')} ayuda="Formato CAN-0001">
              <input id="codigo" name="codigo" value={valores.codigo} onChange={cambiar} onBlur={tocar} placeholder="CAN-0010" className={input(errorDe('codigo'))} />
            </Campo>
            <Campo id="telefono" label="Teléfono" error={errorDe('telefono')} ayuda="10 dígitos, ej. 0991234567">
              <input id="telefono" name="telefono" inputMode="numeric" value={valores.telefono} onChange={cambiar} onBlur={tocar} placeholder="0991234567" className={input(errorDe('telefono'))} />
            </Campo>
            <Campo id="clienteNombre" label="Cliente" error={errorDe('clienteNombre')} className="sm:col-span-2">
              <input id="clienteNombre" name="clienteNombre" value={valores.clienteNombre} onChange={cambiar} onBlur={tocar} placeholder="Nombre del cliente o equipo" className={input(errorDe('clienteNombre'))} />
            </Campo>
            <Campo id="estado" label="Estado" error={errorDe('estado')} className="sm:col-span-2">
              <div className="flex gap-2">
                {['RESERVADA', 'CANCELADA'].map((e) => (
                  <label key={e} className={`cursor-pointer rounded-[30px] px-5 py-2 text-base font-medium transition-colors ${valores.estado === e ? 'bg-obsidian text-paper' : 'bg-mist text-obsidian hover:bg-concrete'}`}>
                    <input type="radio" name="estado" value={e} checked={valores.estado === e} onChange={cambiar} className="sr-only" />
                    {e.charAt(0) + e.slice(1).toLowerCase()}
                  </label>
                ))}
              </div>
            </Campo>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-concrete pt-6">
            <label className="flex items-center gap-2 text-xs text-steel">
              <input type="checkbox" checked={sinValidarFront} onChange={(e) => setSinValidarFront(e.target.checked)} className="accent-[#111]" />
              Modo prueba: enviar sin validar en el front (ver el 400 del back)
            </label>
            <div className="ml-auto flex items-center gap-3">
              {pendientes > 0 && !sinValidarFront && <span className="text-xs text-steel">{pendientes} {pendientes === 1 ? 'campo pendiente' : 'campos pendientes'}</span>}
              <Link to="/reservas-cancha" className="rounded-[30px] bg-mist px-6 py-2 font-medium hover:bg-concrete">Cancelar</Link>
              <button type="submit" disabled={!puedeGuardar}
                className="rounded-[30px] bg-obsidian px-6 py-2 font-medium text-paper transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-25">
                {guardando ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </div>
        </form>

        {/* Resumen estilo checkout */}
        <aside className="h-fit lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] overflow-hidden bg-obsidian">
            <svg viewBox="0 0 400 300" className="h-full w-full p-10" aria-hidden>
              <rect x="40" y="55" width="320" height="190" fill={cancha ? '#2f9149' : '#2a2a2a'} />
              <g fill="none" stroke="#fff" strokeWidth="2.5" opacity={cancha ? 1 : 0.4}>
                <rect x="52" y="67" width="296" height="166" /><path d="M200 67v166" /><circle cx="200" cy="150" r="24" />
                <rect x="52" y="115" width="38" height="70" /><rect x="310" y="115" width="38" height="70" />
              </g>
            </svg>
            <span className="absolute bottom-3 left-3 rounded-[30px] bg-paper px-3 py-1 text-xs font-medium text-obsidian">{cancha?.nombre || 'Elige una cancha'}</span>
          </div>
          <div className="bg-mist p-8">
            <h3 className="text-xl font-medium">Resumen</h3>
            <dl className="mt-6 space-y-4 text-base">
              <Fila k="Código" v={valores.codigo || '—'} />
              <Fila k="Cliente" v={valores.clienteNombre || '—'} />
              <Fila k="Teléfono" v={valores.telefono || '—'} />
              <Fila k="Fecha" v={valores.fecha || '—'} />
              <Fila k="Hora" v={valores.hora !== '' ? `${dos(valores.hora)}:00 – ${dos(Number(valores.hora) + 1)}:00` : '—'} />
            </dl>
            <div className="mt-6 flex items-baseline justify-between border-t border-concrete pt-6">
              <span className="text-base">Total (1 hora)</span>
              <span className="text-2xl font-medium">${cancha ? Number(cancha.precioHora).toFixed(2) : '0.00'}</span>
            </div>
            <span className={`mt-6 inline-block rounded-[30px] px-3 py-1 text-xs font-medium ${valores.estado === 'RESERVADA' ? 'bg-obsidian text-paper' : 'bg-paper text-steel'}`}>{valores.estado}</span>
          </div>
        </aside>
      </section>
    </>
  )
}

/**
 * Disponibilidad de la cancha en la fecha elegida (GET /disponibilidad).
 * Las horas ocupadas por otra reserva RESERVADA no se pueden elegir: así se evita el 409.
 */
function HorasDisponibles({ canchaId, fecha, hora, codigoPropio, onElegir }) {
  const [horas, setHoras] = useState([])
  useEffect(() => {
    if (!canchaId || !fecha) { setHoras([]); return }
    reservasApi.disponibilidad(canchaId, fecha).then(setHoras).catch(() => setHoras([]))
  }, [canchaId, fecha])

  return (
    <div>
      <p className="mb-2 text-sm font-medium">Disponibilidad</p>
      {!canchaId || !fecha ? (
        <p className="bg-mist px-4 py-3 text-sm text-steel">Elige una cancha y una fecha para ver las horas libres.</p>
      ) : (
        <AnimatePresence mode="popLayout">
          <motion.div key={canchaId + fecha} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-1.5">
            {horas.map((h) => {
              const propia = !h.libre && h.codigo === codigoPropio
              const libre = h.libre || propia
              const elegida = String(h.hora) === String(hora)
              return (
                <button key={h.hora} type="button" disabled={!libre} onClick={() => onElegir(h.hora)}
                  title={libre ? `Libre · ${h.hora}:00` : `Ocupada por ${h.codigo} · ${h.nombre}`}
                  className={`min-w-[60px] rounded-[30px] px-3 py-1.5 text-sm font-medium transition-colors ${
                    elegida ? 'bg-obsidian text-paper' : libre ? 'bg-mist hover:bg-concrete' : 'cursor-not-allowed border border-concrete text-faint line-through'}`}>
                  {dos(h.hora)}:00
                </button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      )}
      <p className="mt-2 text-xs text-steel">Tachado = ya reservada. Toca una hora libre para elegirla.</p>
    </div>
  )
}

const input = (error) =>
  `w-full rounded-none border bg-paper px-3 py-3 text-base text-obsidian placeholder:text-faint outline-none transition-colors ${
    error ? 'border-obsidian border-b-2' : 'border-concrete focus:border-obsidian'}`

function Campo({ id, label, error, ayuda, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      {children}
      <p className={`mt-1.5 flex min-h-[20px] items-center gap-1.5 text-xs ${error ? 'font-medium text-obsidian' : 'text-steel'}`}>
        {error && <span aria-hidden className="grid size-3.5 place-items-center rounded-full bg-obsidian text-[9px] text-paper">!</span>}
        {error || ayuda || ''}
      </p>
    </div>
  )
}

function Fila({ k, v }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-steel">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  )
}
