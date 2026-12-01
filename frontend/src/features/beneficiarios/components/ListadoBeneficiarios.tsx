import type { UseQueryResult } from '@tanstack/react-query'
import { useMemo, type ReactNode } from 'react'
import { Button } from '../../../components/ui/Button'
import type { Beneficiario } from '../../../types/beneficiario'
import { filtrarBeneficiarios } from '../busqueda'
import { BeneficiariosTable } from './BeneficiariosTable'

interface Props {
  consulta: UseQueryResult<Beneficiario[]>
  busqueda: string
  onLimpiarBusqueda: () => void
  onEditar: (beneficiario: Beneficiario) => void
  onEliminar: (beneficiario: Beneficiario) => void
}

/** Muestra el estado que corresponda: cargando, error, vacío, sin resultados o la tabla. */
export function ListadoBeneficiarios({ consulta, busqueda, onLimpiarBusqueda, onEditar, onEliminar }: Props) {
  const filtrados = useMemo(() => filtrarBeneficiarios(consulta.data ?? [], busqueda), [consulta.data, busqueda])

  if (consulta.isPending) return <Cargando />

  if (consulta.isError) {
    return (
      <Mensaje titulo="No se pudo cargar el listado." detalle={consulta.error.message}>
        <Button variante="secundario" className="mt-4" onClick={() => consulta.refetch()}>
          Reintentar
        </Button>
      </Mensaje>
    )
  }

  if (consulta.data.length === 0) {
    return (
      <Mensaje
        titulo="Aún no hay beneficiarios registrados."
        detalle="Registre a la primera persona del programa para empezar."
      />
    )
  }

  if (filtrados.length === 0) {
    return (
      <Mensaje titulo={`Ningún beneficiario coincide con «${busqueda.trim()}».`}>
        <Button variante="texto" className="mt-2" onClick={onLimpiarBusqueda}>
          Limpiar búsqueda
        </Button>
      </Mensaje>
    )
  }

  return <BeneficiariosTable beneficiarios={filtrados} onEditar={onEditar} onEliminar={onEliminar} />
}

function Cargando() {
  return (
    <div className="space-y-3 p-4" aria-label="Cargando beneficiarios">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-12 animate-pulse rounded bg-fondo" />
      ))}
    </div>
  )
}

function Mensaje({ titulo, detalle, children }: { titulo: string; detalle?: string; children?: ReactNode }) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="font-semibold">{titulo}</p>
      {detalle && <p className="mt-1 text-sm text-tenue">{detalle}</p>}
      {children}
    </div>
  )
}
