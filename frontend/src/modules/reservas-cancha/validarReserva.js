// Validación reactiva del formulario (misma regla que el DTO del back).
const CODIGO = /^CAN-\d{4}$/
const NOMBRE = /^[\p{L} ]+$/u
const TELEFONO = /^\d{10}$/

export const RESERVA_VACIA = {
  codigo: '',
  clienteNombre: '',
  telefono: '',
  fecha: '',
  hora: '',
  estado: 'RESERVADA',
  canchaId: '',
}

export function validarReserva(v) {
  const e = {}

  if (!v.codigo.trim()) e.codigo = 'El código es obligatorio'
  else if (!CODIGO.test(v.codigo.trim())) e.codigo = 'Usa el formato CAN-0001'

  const nombre = v.clienteNombre.trim()
  if (!nombre) e.clienteNombre = 'El nombre del cliente es obligatorio'
  else if (nombre.length < 3 || nombre.length > 100) e.clienteNombre = 'Entre 3 y 100 caracteres'
  else if (!NOMBRE.test(nombre)) e.clienteNombre = 'Solo letras y espacios'

  if (!v.telefono.trim()) e.telefono = 'El teléfono es obligatorio'
  else if (!TELEFONO.test(v.telefono.trim())) e.telefono = 'Debe tener exactamente 10 dígitos'

  if (!v.fecha) e.fecha = 'La fecha es obligatoria'

  if (v.hora === '') e.hora = 'La hora es obligatoria'
  else {
    const h = Number(v.hora)
    if (!Number.isInteger(h)) e.hora = 'Debe ser un número entero'
    else if (h < 6 || h > 22) e.hora = 'La hora debe estar entre 6 y 22'
  }

  if (!['RESERVADA', 'CANCELADA'].includes(v.estado)) e.estado = 'Elige RESERVADA o CANCELADA'

  if (!v.canchaId) e.canchaId = 'Elige una cancha'

  return e
}

/** Convierte los valores del formulario (strings) al DTO que espera el back. */
export function aDto(v) {
  const num = (x) => (x === '' ? null : Number(x))
  return {
    codigo: v.codigo.trim(),
    clienteNombre: v.clienteNombre.trim(),
    telefono: v.telefono.trim(),
    fecha: v.fecha || null,
    hora: num(v.hora),
    estado: v.estado,
    canchaId: num(v.canchaId),
  }
}

export function aFormulario(r) {
  return {
    codigo: r.codigo,
    clienteNombre: r.clienteNombre,
    telefono: r.telefono,
    fecha: r.fecha,
    hora: String(r.hora),
    estado: r.estado,
    canchaId: String(r.canchaId),
  }
}
