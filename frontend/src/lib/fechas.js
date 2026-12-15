/** Fecha local en formato ISO (YYYY-MM-DD), sin desfases de zona horaria. */
export function isoLocal(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Los próximos n días a partir de hoy: [{ iso, dia: 'mar', num: 15, mes: 'dic' }] */
export function proximosDias(n = 7) {
  const dias = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  return Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return { iso: isoLocal(d), dia: dias[d.getDay()], num: d.getDate(), mes: meses[d.getMonth()] }
  })
}
