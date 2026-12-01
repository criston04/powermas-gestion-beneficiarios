import type { Beneficiario, BeneficiarioFormValues, ErroresFormulario } from '../../types/beneficiario'
import type { DocumentoIdentidad } from '../../types/documentoIdentidad'

/**
 * Opciones del select de tipo de documento.
 * Normalmente son solo los activos, pero al editar un beneficiario cuyo tipo
 * fue desactivado después, ese tipo se agrega para que el registro se pueda seguir editando.
 */
export function documentosParaFormulario(
  activos: DocumentoIdentidad[],
  beneficiario: Beneficiario | null,
): DocumentoIdentidad[] {
  if (!beneficiario || activos.some((d) => d.id === beneficiario.documentoIdentidadId)) return activos

  return [
    ...activos,
    {
      id: beneficiario.documentoIdentidadId,
      nombre: beneficiario.documentoNombre,
      abreviatura: beneficiario.documentoAbreviatura,
      pais: beneficiario.documentoPais,
      longitud: beneficiario.documentoLongitud,
      soloNumeros: beneficiario.documentoSoloNumeros,
      activo: beneficiario.documentoActivo,
    },
  ]
}

const CAMPOS: ReadonlyArray<keyof BeneficiarioFormValues> = [
  'nombres', 'apellidos', 'documentoIdentidadId', 'numeroDocumento', 'fechaNacimiento', 'sexo',
]

/**
 * Reparte los errores de un 400 del backend entre los campos del formulario.
 * Si alguno no corresponde a un campo, el formulario debe mostrar el mensaje general.
 */
export function separarErroresServidor(errores: Record<string, string[]>) {
  const porCampo: ErroresFormulario = {}
  let hayErroresSinCampo = Object.keys(errores).length === 0

  for (const [clave, mensajes] of Object.entries(errores)) {
    const campo = CAMPOS.find((c) => c === clave)
    if (campo) porCampo[campo] = mensajes[0]
    else hayErroresSinCampo = true
  }

  return { porCampo, hayErroresSinCampo }
}
