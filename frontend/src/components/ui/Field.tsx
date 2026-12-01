import type { ReactNode } from 'react'

interface Props {
  id: string
  etiqueta: string
  error?: string
  ayuda?: ReactNode
  children: ReactNode
}

/** Etiqueta + control + texto de ayuda + mensaje de error, conectados por id para lectores de pantalla. */
export function Field({ id, etiqueta, error, ayuda, children }: Props) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {etiqueta}
      </label>
      {children}
      {ayuda && (
        <div id={`${id}-ayuda`} className="mt-1.5 text-sm text-tenue">
          {ayuda}
        </div>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
