/** Fecha de hoy en formato yyyy-mm-dd según la hora local del navegador. */
export function hoyISO(): string {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

/** "1990-05-14T00:00:00" → "1990-05-14" (valor que entiende <input type="date">). */
export function aFechaInput(fechaApi: string): string {
  return fechaApi.slice(0, 10)
}

/** "1990-05-14T00:00:00" → "14/05/1990". */
export function formatearFecha(fechaApi: string): string {
  const [anio, mes, dia] = aFechaInput(fechaApi).split('-')
  return `${dia}/${mes}/${anio}`
}

/** Edad cumplida en años a la fecha `hoy` (yyyy-mm-dd). */
export function calcularEdad(fechaApi: string, hoy: string = hoyISO()): number {
  const [a, m, d] = aFechaInput(fechaApi).split('-').map(Number)
  const [ha, hm, hd] = hoy.split('-').map(Number)
  const yaCumplio = hm > m || (hm === m && hd >= d)
  return ha - a - (yaCumplio ? 0 : 1)
}
