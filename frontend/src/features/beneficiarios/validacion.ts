import type { DocumentoIdentidad } from '../../types/documentoIdentidad'
import type { BeneficiarioFormValues, ErroresFormulario } from '../../types/beneficiario'

/**
 * Reglas del formulario de beneficiario: las mismas que BeneficiarioValidator.cs.
 * Aquí dan respuesta inmediata; el backend vuelve a validar siempre.
 */

export const MAX_NOMBRES = 100
export const MAX_APELLIDOS = 100

/** Texto del formato esperado, ej. "8 dígitos". */
export function describirFormato(documento: DocumentoIdentidad): string {
  return documento.soloNumeros
    ? `${documento.longitud} dígitos`
    : `${documento.longitud} caracteres alfanuméricos`
}

/** Quita caracteres no permitidos para el tipo, pasa a mayúsculas y corta en la longitud. */
export function limpiarNumeroDocumento(valor: string, documento: DocumentoIdentidad | undefined): string {
  if (!documento) return valor.toUpperCase()

  const noPermitidos = documento.soloNumeros ? /[^0-9]/g : /[^0-9A-Za-z]/g
  return valor.replace(noPermitidos, '').toUpperCase().slice(0, documento.longitud)
}

export function validarNumeroDocumento(numero: string, documento: DocumentoIdentidad): string | undefined {
  const formato = documento.soloNumeros ? /^[0-9]+$/ : /^[0-9A-Za-z]+$/
  const esValido = formato.test(numero) && numero.length === documento.longitud

  return esValido ? undefined : `El ${documento.abreviatura} debe tener ${describirFormato(documento)}.`
}

/**
 * @param hoy fecha actual yyyy-mm-dd (parámetro para poder probarla)
 * @returns errores por campo; objeto vacío si todo es válido
 */
export function validarBeneficiario(
  form: BeneficiarioFormValues,
  documento: DocumentoIdentidad | undefined,
  hoy: string,
): ErroresFormulario {
  const errores: ErroresFormulario = {
    nombres: validarTexto(form.nombres, 'Los nombres', MAX_NOMBRES),
    apellidos: validarTexto(form.apellidos, 'Los apellidos', MAX_APELLIDOS),
    documentoIdentidadId: form.documentoIdentidadId ? undefined : 'El tipo de documento es obligatorio.',
    numeroDocumento: validarNumero(form.numeroDocumento, documento),
    fechaNacimiento: validarFechaNacimiento(form.fechaNacimiento, hoy),
    sexo: form.sexo ? undefined : 'El sexo es obligatorio.',
  }

  return quitarVacios(errores)
}

function validarTexto(valor: string, campo: string, maximo: number): string | undefined {
  const texto = valor.trim()
  if (!texto) return `${campo} son obligatorios.`
  return texto.length > maximo ? `${campo} no pueden superar ${maximo} caracteres.` : undefined
}

function validarNumero(valor: string, documento: DocumentoIdentidad | undefined): string | undefined {
  const numero = valor.trim()
  if (!documento) return 'Seleccione primero el tipo de documento.'
  if (!numero) return 'El número de documento es obligatorio.'
  return validarNumeroDocumento(numero, documento)
}

/** Las fechas yyyy-mm-dd se pueden comparar como texto. */
function validarFechaNacimiento(fecha: string, hoy: string): string | undefined {
  if (!fecha) return 'La fecha de nacimiento es obligatoria.'
  return fecha > hoy ? 'La fecha de nacimiento no puede ser futura.' : undefined
}

function quitarVacios(errores: ErroresFormulario): ErroresFormulario {
  return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje))
}
