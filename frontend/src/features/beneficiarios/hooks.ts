import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { beneficiariosApi } from '../../api/beneficiariosApi'
import { documentosIdentidadApi } from '../../api/documentosIdentidadApi'
import type { BeneficiarioRequest } from '../../types/beneficiario'

/**
 * TanStack Query maneja el estado del servidor: caché, carga, errores y refresco.
 * Las claves agrupan los datos para poder invalidarlos tras una mutación.
 */
export const queryKeys = {
  beneficiarios: ['beneficiarios'] as const,
  documentos: ['documentos-identidad', 'activos'] as const,
}

export function useBeneficiarios() {
  return useQuery({ queryKey: queryKeys.beneficiarios, queryFn: beneficiariosApi.listar })
}

export function useDocumentosIdentidad() {
  return useQuery({
    queryKey: queryKeys.documentos,
    queryFn: documentosIdentidadApi.listarActivos,
    staleTime: 5 * 60 * 1000, // casi nunca cambian: 5 minutos en caché
  })
}

/** Crea o actualiza según reciba id. Al terminar, vuelve a pedir el listado. */
export function useGuardarBeneficiario() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, datos }: { id: number | null; datos: BeneficiarioRequest }) =>
      id === null ? beneficiariosApi.crear(datos) : beneficiariosApi.actualizar(id, datos),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.beneficiarios }),
  })
}

export function useEliminarBeneficiario() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => beneficiariosApi.eliminar(id),
    // onSettled (no onSuccess): si falla porque otro usuario ya lo eliminó (404),
    // igual se refresca la lista para que la fila desaparezca
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.beneficiarios }),
  })
}
