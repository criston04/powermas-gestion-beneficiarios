import type { Beneficiario, BeneficiarioRequest } from '../types/beneficiario'
import { http } from './http'

export const beneficiariosApi = {
  listar: () => http<Beneficiario[]>('/beneficiarios'),

  obtener: (id: number) => http<Beneficiario>(`/beneficiarios/${id}`),

  crear: (datos: BeneficiarioRequest) =>
    http<Beneficiario>('/beneficiarios', { method: 'POST', body: JSON.stringify(datos) }),

  actualizar: (id: number, datos: BeneficiarioRequest) =>
    http<Beneficiario>(`/beneficiarios/${id}`, { method: 'PUT', body: JSON.stringify(datos) }),

  eliminar: (id: number) => http<void>(`/beneficiarios/${id}`, { method: 'DELETE' }),
}
