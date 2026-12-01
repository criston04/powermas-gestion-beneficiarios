import type { DocumentoIdentidad } from '../types/documentoIdentidad'
import { http } from './http'

export const documentosIdentidadApi = {
  listarActivos: () => http<DocumentoIdentidad[]>('/documentos-identidad'),
}
