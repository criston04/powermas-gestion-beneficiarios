import { useEffect } from 'react'

interface Props {
  tipo: 'exito' | 'error'
  mensaje: string
  onCerrar: () => void
}

/** Mensaje temporal en la parte inferior; se oculta solo a los 4 segundos. */
export function Toast({ tipo, mensaje, onCerrar }: Props) {
  useEffect(() => {
    const t = setTimeout(onCerrar, 4000)
    return () => clearTimeout(t)
  }, [mensaje, onCerrar])

  return (
    <div
      role={tipo === 'error' ? 'alert' : 'status'}
      className={`fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-md px-4 py-3 text-sm text-white shadow-lg ${
        tipo === 'exito' ? 'bg-tinta' : 'bg-error'
      }`}
    >
      <span>{mensaje}</span>
      <button type="button" onClick={onCerrar} className="font-semibold underline-offset-2 hover:underline">
        Cerrar
      </button>
    </div>
  )
}
