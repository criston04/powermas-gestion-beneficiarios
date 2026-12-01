import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  abierto: boolean
  onCerrar: () => void
  etiqueta: string
  /** "centro" para confirmaciones, "lateral" para formularios */
  posicion?: 'centro' | 'lateral'
  children: ReactNode
}

/**
 * Envoltorio del <dialog> nativo: trae gratis el foco atrapado,
 * cierre con Escape y el fondo oscurecido.
 */
export function Dialog({ abierto, onCerrar, etiqueta, posicion = 'centro', children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (abierto && !dialogo.open) dialogo.showModal()
    if (!abierto && dialogo.open) dialogo.close()
  }, [abierto])

  const clases =
    posicion === 'lateral'
      ? 'panel-lateral m-0 ml-auto h-dvh max-h-dvh w-full max-w-lg'
      : 'm-auto w-[calc(100%-2rem)] max-w-md rounded-lg'

  return (
    <dialog
      ref={ref}
      aria-label={etiqueta}
      onClose={onCerrar}
      // Clic en el fondo oscuro (fuera del contenido) cierra el diálogo
      onClick={(e) => e.target === ref.current && onCerrar()}
      className={`bg-white p-0 text-tinta shadow-xl backdrop:bg-tinta/40 ${clases}`}
    >
      {abierto && children}
    </dialog>
  )
}
