import { useCallback, useState } from 'react'

/** Notificaciones efímeras: toast('texto') y desaparecen solas a los 3.5 s. */
export function useToasts() {
  const [toasts, setToasts] = useState([])
  const toast = useCallback((texto) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, texto }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])
  return { toasts, toast }
}
