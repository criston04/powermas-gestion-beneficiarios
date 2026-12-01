
/** Clases comunes para input y select; cambian de color si hay error. */
export function claseControl(conError: boolean): string {
  return `block w-full rounded-md border bg-white px-3 py-2 text-sm text-tinta shadow-xs
    placeholder:text-tenue/70 disabled:cursor-not-allowed disabled:bg-fondo
    focus:outline-2 focus:-outline-offset-1 ${
      conError ? 'border-error focus:outline-error' : 'border-linea focus:outline-acento'
    }`
}

/** Props de accesibilidad para el control dentro de un Field. */
export function ariaCampo(id: string, error?: string, tieneAyuda = false) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [tieneAyuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
  }
}
