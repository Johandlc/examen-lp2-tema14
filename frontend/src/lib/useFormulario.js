import { useMemo, useState } from 'react'

/**
 * Formulario reactivo: los errores se recalculan en cada cambio.
 * - errorDe(campo): mensaje a mostrar debajo del input (front o back).
 * - esValido: false mientras haya al menos un error -> botón Guardar deshabilitado.
 * - setErroresServidor: errores por campo que llegan en un 400 del back.
 */
export function useFormulario(inicial, validar) {
  const [valores, setValores] = useState(inicial)
  const [tocados, setTocados] = useState({})
  const [erroresServidor, setErroresServidor] = useState({})

  const errores = useMemo(() => validar(valores), [valores, validar])

  function cambiar(e) {
    const { name, value } = e.target
    setValores((v) => ({ ...v, [name]: value }))
    setTocados((t) => ({ ...t, [name]: true }))
    setErroresServidor((s) => {
      if (!s[name]) return s
      const copia = { ...s }
      delete copia[name]
      return copia
    })
  }

  function tocar(e) {
    setTocados((t) => ({ ...t, [e.target.name]: true }))
  }

  function cargar(datos) {
    setValores(datos)
    setTocados({})
    setErroresServidor({})
  }

  const errorDe = (campo) => erroresServidor[campo] || (tocados[campo] ? errores[campo] : null) || null

  return {
    valores,
    cambiar,
    tocar,
    cargar,
    errorDe,
    errores,
    esValido: Object.keys(errores).length === 0,
    setErroresServidor,
  }
}
