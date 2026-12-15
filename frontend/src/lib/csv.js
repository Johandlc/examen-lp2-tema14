/** Descarga un CSV (separado por ;) que Excel abre con tildes correctas. */
export function descargarCsv(nombre, columnas, filas) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lineas = [columnas.map(([, titulo]) => esc(titulo)).join(';'),
    ...filas.map((f) => columnas.map(([campo]) => esc(f[campo])).join(';'))]
  const blob = new Blob(['﻿' + lineas.join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  a.click()
  URL.revokeObjectURL(url)
}
