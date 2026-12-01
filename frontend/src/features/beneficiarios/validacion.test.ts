import { describe, expect, it } from 'vitest'
import type { DocumentoIdentidad } from '../../types/documentoIdentidad'
import type { BeneficiarioFormValues } from '../../types/beneficiario'
import { describirFormato, limpiarNumeroDocumento, validarBeneficiario } from './validacion'

const HOY = '2026-12-01'

const dniPeru: DocumentoIdentidad = {
  id: 1, nombre: 'Documento Nacional de Identidad', abreviatura: 'DNI',
  pais: 'Perú', longitud: 8, soloNumeros: true, activo: true,
}
const dniEspana: DocumentoIdentidad = { ...dniPeru, id: 4, pais: 'España', longitud: 9, soloNumeros: false }

const valido: BeneficiarioFormValues = {
  nombres: 'María Elena',
  apellidos: 'Quispe Huamán',
  documentoIdentidadId: '1',
  numeroDocumento: '45879632',
  fechaNacimiento: '1990-05-14',
  sexo: 'F',
}

describe('validarBeneficiario', () => {
  it('no devuelve errores con datos válidos', () => {
    expect(validarBeneficiario(valido, dniPeru, HOY)).toEqual({})
  })

  it('exige la longitud del tipo de documento y dice el formato esperado', () => {
    const errores = validarBeneficiario({ ...valido, numeroDocumento: '1234567' }, dniPeru, HOY)
    expect(errores.numeroDocumento).toContain('8 dígitos')
  })

  it('rechaza letras cuando el documento es solo numérico', () => {
    const errores = validarBeneficiario({ ...valido, numeroDocumento: '4587963A' }, dniPeru, HOY)
    expect(errores.numeroDocumento).toBeDefined()
  })

  it('acepta letras y números cuando el documento no es solo numérico', () => {
    const form = { ...valido, documentoIdentidadId: '4', numeroDocumento: '12345678Z' }
    expect(validarBeneficiario(form, dniEspana, HOY)).toEqual({})
  })

  it('rechaza símbolos en documentos alfanuméricos', () => {
    const form = { ...valido, documentoIdentidadId: '4', numeroDocumento: '1234-678Z' }
    expect(validarBeneficiario(form, dniEspana, HOY).numeroDocumento).toBeDefined()
  })

  it('rechaza una fecha de nacimiento futura', () => {
    const errores = validarBeneficiario({ ...valido, fechaNacimiento: '2026-12-02' }, dniPeru, HOY)
    expect(errores.fechaNacimiento).toBe('La fecha de nacimiento no puede ser futura.')
  })

  it('acepta como fecha de nacimiento el día de hoy', () => {
    expect(validarBeneficiario({ ...valido, fechaNacimiento: HOY }, dniPeru, HOY)).toEqual({})
  })

  it('marca todos los campos obligatorios vacíos', () => {
    const vacio: BeneficiarioFormValues = {
      nombres: ' ', apellidos: '', documentoIdentidadId: '', numeroDocumento: '', fechaNacimiento: '', sexo: '',
    }
    const errores = validarBeneficiario(vacio, undefined, HOY)
    expect(Object.keys(errores).sort()).toEqual(
      ['apellidos', 'documentoIdentidadId', 'fechaNacimiento', 'nombres', 'numeroDocumento', 'sexo'],
    )
  })

  it('pide elegir el tipo antes de escribir el número', () => {
    const errores = validarBeneficiario({ ...valido, documentoIdentidadId: '' }, undefined, HOY)
    expect(errores.numeroDocumento).toBe('Seleccione primero el tipo de documento.')
  })

  it('ignora espacios al inicio y al final del número', () => {
    expect(validarBeneficiario({ ...valido, numeroDocumento: ' 45879632 ' }, dniPeru, HOY)).toEqual({})
  })
})

describe('describirFormato', () => {
  it('describe documentos numéricos y alfanuméricos', () => {
    expect(describirFormato(dniPeru)).toBe('8 dígitos')
    expect(describirFormato(dniEspana)).toBe('9 caracteres alfanuméricos')
  })
})

describe('limpiarNumeroDocumento', () => {
  it('deja solo dígitos en documentos numéricos y corta en la longitud', () => {
    expect(limpiarNumeroDocumento('45a87-96321', dniPeru)).toBe('45879632')
  })

  it('pasa a mayúsculas y quita símbolos en documentos alfanuméricos', () => {
    expect(limpiarNumeroDocumento('1234 5678-z', dniEspana)).toBe('12345678Z')
  })
})
