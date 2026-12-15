import { useMemo, useState } from 'react'

/**
 * Ordenamiento por columna + paginación en el cliente.
 * orden = { campo, dir: 'asc' | 'desc' }; ordenarPor(campo) alterna la dirección.
 */
export function useTabla(filas, { porPagina = 8, ordenInicial = { campo: 'fecha', dir: 'desc' } } = {}) {
  const [orden, setOrden] = useState(ordenInicial)
  const [pagina, setPagina] = useState(1)

  const ordenadas = useMemo(() => {
    const { campo, dir } = orden
    const copia = [...filas]
    copia.sort((a, b) => {
      const x = a[campo], y = b[campo]
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'es', { numeric: true })
      return dir === 'asc' ? r : -r
    })
    return copia
  }, [filas, orden])

  const totalPaginas = Math.max(1, Math.ceil(ordenadas.length / porPagina))
  const actual = Math.min(pagina, totalPaginas)
  const visibles = ordenadas.slice((actual - 1) * porPagina, actual * porPagina)

  function ordenarPor(campo) {
    setOrden((o) => ({ campo, dir: o.campo === campo && o.dir === 'asc' ? 'desc' : 'asc' }))
    setPagina(1)
  }

  return { visibles, orden, ordenarPor, pagina: actual, totalPaginas, setPagina, total: ordenadas.length }
}
