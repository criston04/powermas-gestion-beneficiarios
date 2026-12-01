export type Sexo = 'M' | 'F'

/** Beneficiario tal como lo devuelve la API. */
export interface Beneficiario {
  id: number
  nombres: string
  apellidos: string
  documentoIdentidadId: number
  numeroDocumento: string
  /** Viene como "1990-05-14T00:00:00" */
  fechaNacimiento: string
  sexo: Sexo
  documentoNombre: string
  documentoAbreviatura: string
  documentoPais: string
  /** Reglas del tipo de documento, para poder editar aunque el tipo ya no esté activo */
  documentoLongitud: number
  documentoSoloNumeros: boolean
  documentoActivo: boolean
}

/** Cuerpo que se envía a la API al crear o editar. */
export interface BeneficiarioRequest {
  nombres: string
  apellidos: string
  documentoIdentidadId: number | null
  numeroDocumento: string
  fechaNacimiento: string | null
  sexo: Sexo | ''
}

/** Valores del formulario: todo como texto, tal como lo manejan los inputs. */
export interface BeneficiarioFormValues {
  nombres: string
  apellidos: string
  documentoIdentidadId: string
  numeroDocumento: string
  fechaNacimiento: string
  sexo: Sexo | ''
}

export type ErroresFormulario = Partial<Record<keyof BeneficiarioFormValues, string>>
