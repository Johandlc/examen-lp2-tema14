import { http } from '../../api/http.js'

const BASE = '/api/v1/reservas-cancha'

export const reservasApi = {
  listar: () => http(BASE),
  buscar: (id) => http(`${BASE}/${id}`),
  crear: (datos) => http(BASE, { method: 'POST', body: datos }),
  actualizar: (id, datos) => http(`${BASE}/${id}`, { method: 'PUT', body: datos }),
  eliminar: (id) => http(`${BASE}/${id}`, { method: 'DELETE' }),
  cancelar: (id) => http(`${BASE}/${id}/cancelar`, { method: 'PATCH' }),
  agenda: (fecha) => http(`${BASE}/agenda?fecha=${fecha}`),
  disponibilidad: (canchaId, fecha) => http(`${BASE}/disponibilidad?canchaId=${canchaId}&fecha=${fecha}`),
  canchas: () => http('/api/v1/canchas'),
}
