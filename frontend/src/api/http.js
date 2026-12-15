/**
 * Cliente HTTP único. Envía la cookie de sesión (credentials: 'include')
 * y convierte cualquier respuesta 4xx/5xx en un HttpError con el ApiError del back.
 */
export class HttpError extends Error {
  constructor(status, body) {
    super(body?.message || `Error HTTP ${status}`)
    this.status = status
    this.fieldErrors = body?.fieldErrors || {}
    this.body = body
  }
}

let alNoAutenticado = () => {}
export function onNoAutenticado(fn) {
  alNoAutenticado = fn
}

export async function http(url, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(url, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new HttpError(0, { message: 'No se pudo conectar con el servidor. ¿Está levantado el back en :8081?' })
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    if (res.status === 401 && !url.endsWith('/auth/login')) alNoAutenticado()
    if (!data && res.status === 403) {
      throw new HttpError(403, { message: 'El servidor rechazó la petición (403 sin ApiError). Suele ser CORS: revisa que el back esté levantado en el puerto correcto.' })
    }
    throw new HttpError(res.status, data)
  }
  return data
}

/** Texto amigable para mostrar un error del back al usuario. */
export function describirError(err) {
  if (!(err instanceof HttpError)) return { titulo: 'Error', detalle: String(err?.message || err) }
  const titulos = {
    0: 'Sin conexión',
    400: '400 · Datos no válidos',
    401: '401 · Sesión requerida',
    403: '403 · Sin permiso',
    404: '404 · No encontrado',
    409: '409 · Conflicto',
    500: '500 · Error del servidor',
  }
  return { titulo: titulos[err.status] || `Error ${err.status}`, detalle: err.message, status: err.status }
}
