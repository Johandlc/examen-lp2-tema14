import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { reservasApi } from './reservasApi.js'
import { proximosDias } from '../../lib/fechas.js'

const HORAS = Array.from({ length: 17 }, (_, i) => i + 6) // 6..22

/**
 * Agenda del día: canchas × horas. Celda negra = RESERVADA (clic para editar),
 * celda libre = clic para crear una reserva con cancha, fecha y hora ya llenas.
 */
export default function AgendaCanchas({ canchas, version, onOcupacion }) {
  const dias = proximosDias(7)
  const [fecha, setFecha] = useState(dias[0].iso)
  const [reservas, setReservas] = useState([])

  useEffect(() => {
    reservasApi.agenda(fecha).then(setReservas).catch(() => setReservas([]))
  }, [fecha, version])

  const activas = reservas.filter((r) => r.estado === 'RESERVADA')
  const celda = (canchaId, h) => activas.find((r) => r.canchaId === canchaId && r.hora === h)
  const ocupacion = canchas.length ? Math.round((activas.length / (canchas.length * HORAS.length)) * 100) : 0

  useEffect(() => { onOcupacion?.(ocupacion, fecha) }, [ocupacion, fecha, onOcupacion])

  return (
    <section id="agenda" className="mx-auto max-w-[1440px] px-9 pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-medium leading-tight">Agenda del día</h2>
          <p className="mt-1 text-sm text-steel">{activas.length} reservas · {ocupacion}% de ocupación · toca una hora libre para reservar</p>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {dias.map((d) => (
            <button key={d.iso} onClick={() => setFecha(d.iso)}
              className={`shrink-0 rounded-[30px] px-4 py-1.5 text-sm font-medium transition-colors ${fecha === d.iso ? 'bg-obsidian text-paper' : 'bg-mist hover:bg-concrete'}`}>
              {d.dia} {d.num}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-x-auto border-t border-concrete">
        <table className="w-full min-w-[1100px] table-fixed border-collapse text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-48 bg-paper py-3 pr-3 text-left font-normal text-steel">Cancha</th>
              {HORAS.map((h) => <th key={h} className="py-3 font-normal text-steel">{String(h).padStart(2, '0')}</th>)}
            </tr>
          </thead>
          <tbody>
            {canchas.map((c) => (
              <tr key={c.id} className="border-t border-concrete">
                <td className="sticky left-0 z-10 bg-paper py-2 pr-3 text-sm font-medium">{c.nombre}</td>
                {HORAS.map((h) => {
                  const r = celda(c.id, h)
                  return (
                    <td key={h} className="p-0.5">
                      {r ? (
                        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                          <Link to={`/reservas-cancha/${r.id}/editar`} title={`${r.codigo} · ${r.clienteNombre}`}
                            className="flex h-10 items-center justify-center bg-obsidian px-1 text-[10px] font-medium text-paper hover:opacity-80">
                            <span className="truncate">{r.codigo.slice(4)}</span>
                          </Link>
                        </motion.div>
                      ) : (
                        <Link to={`/reservas-cancha/nueva?canchaId=${c.id}&fecha=${fecha}&hora=${h}`} aria-label={`Reservar ${c.nombre} a las ${h}:00`}
                          className="group flex h-10 items-center justify-center bg-mist text-faint transition-colors hover:bg-obsidian hover:text-paper">
                          <span className="opacity-0 group-hover:opacity-100">+</span>
                        </Link>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
