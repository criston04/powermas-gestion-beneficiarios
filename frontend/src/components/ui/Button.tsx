import type { ButtonHTMLAttributes } from 'react'

type Variante = 'primario' | 'secundario' | 'peligro' | 'texto'

const estilos: Record<Variante, string> = {
  primario: 'bg-marca text-white hover:bg-marca-oscuro',
  secundario: 'border border-linea bg-white text-tinta hover:bg-fondo',
  peligro: 'bg-error text-white hover:bg-error/90',
  texto: 'text-marca hover:bg-marca-suave',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  cargando?: boolean
}

export function Button({ variante = 'primario', cargando = false, disabled, className = '', children, ...props }: Props) {
  return (
    <button
      type="button"
      disabled={disabled || cargando}
      aria-busy={cargando}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm font-semibold transition-colors
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento
        disabled:cursor-not-allowed disabled:opacity-60 ${estilos[variante]} ${className}`}
      {...props}
    >
      {cargando && (
        <span className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />
      )}
      {children}
    </button>
  )
}
