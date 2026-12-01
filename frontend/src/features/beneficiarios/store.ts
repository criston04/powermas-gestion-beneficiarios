import { create } from 'zustand'
import type { Beneficiario } from '../../types/beneficiario'

/**
 * Zustand guarda solo estado de la interfaz (qué panel está abierto, qué se busca).
 * Los datos del servidor viven en TanStack Query, no aquí.
 */
interface Aviso {
  tipo: 'exito' | 'error'
  mensaje: string
}

interface BeneficiariosUiState {
  panelAbierto: boolean
  /** null = registrando uno nuevo */
  enEdicion: Beneficiario | null
  aEliminar: Beneficiario | null
  busqueda: string
  aviso: Aviso | null

  abrirNuevo: () => void
  abrirEdicion: (beneficiario: Beneficiario) => void
  cerrarPanel: () => void
  pedirEliminacion: (beneficiario: Beneficiario) => void
  cancelarEliminacion: () => void
  setBusqueda: (texto: string) => void
  mostrarAviso: (aviso: Aviso) => void
  cerrarAviso: () => void
}

export const useBeneficiariosUi = create<BeneficiariosUiState>((set) => ({
  panelAbierto: false,
  enEdicion: null,
  aEliminar: null,
  busqueda: '',
  aviso: null,

  abrirNuevo: () => set({ panelAbierto: true, enEdicion: null }),
  abrirEdicion: (beneficiario) => set({ panelAbierto: true, enEdicion: beneficiario }),
  cerrarPanel: () => set({ panelAbierto: false, enEdicion: null }),
  pedirEliminacion: (beneficiario) => set({ aEliminar: beneficiario }),
  cancelarEliminacion: () => set({ aEliminar: null }),
  setBusqueda: (busqueda) => set({ busqueda }),
  mostrarAviso: (aviso) => set({ aviso }),
  cerrarAviso: () => set({ aviso: null }),
}))
