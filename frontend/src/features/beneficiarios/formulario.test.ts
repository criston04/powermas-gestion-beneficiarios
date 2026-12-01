import { describe, expect, it } from 'vitest'
import type { Beneficiario } from '../../types/beneficiario'
import type { DocumentoIdentidad } from '../../types/documentoIdentidad'
import { documentosParaFormulario, separarErroresServidor } from './formulario'

const dni: DocumentoIdentidad = {
  id: 1, nombre: 'Documento Nacional de Identidad', abreviatura: 'DNI', pais: 'Perú',
  longitud: 8, soloNumeros: true, activo: true,
}

const conLibretaInactiva: Beneficiario = {
  id: 9, nombres: 'Ana', apellidos: 'Ríos', documentoIdentidadId: 7, numeroDocumento: '12345678',
  fechaNacimiento: '1970-01-01T00:00:00', sexo: 'F',
  documentoNombre: 'Libreta Electoral', documentoAbreviatura: 'LE', documentoPais: 'Perú',
  documentoLongitud: 8, documentoSoloNumeros: true, documentoActivo: false,
}

describe('documentosParaFormulario', () => {
  it('al registrar devuelve solo los documentos activos', () => {
    expect(documentosParaFormulario([dni], null)).toEqual([dni])
  })

  it('al editar agrega el tipo actual del beneficiario si ya no está activo', () => {
    const lista = documentosParaFormulario([dni], conLibretaInactiva)
    expect(lista).toHaveLength(2)
    expect(lista[1]).toEqual({
      id: 7, nombre: 'Libreta Electoral', abreviatura: 'LE', pais: 'Perú',
      longitud: 8, soloNumeros: true, activo: false,
    })
  })

  it('no duplica el tipo actual si sigue activo', () => {
    const conDni = { ...conLibretaInactiva, documentoIdentidadId: 1 }
    expect(documentosParaFormulario([dni], conDni)).toEqual([dni])
  })
})

describe('separarErroresServidor', () => {
  it('asigna cada mensaje a su campo del formulario', () => {
    const r = separarErroresServidor({ numeroDocumento: ['El DNI debe tener 8 dígitos.'] })
    expect(r.porCampo).toEqual({ numeroDocumento: 'El DNI debe tener 8 dígitos.' })
    expect(r.hayErroresSinCampo).toBe(false)
  })

  it('avisa cuando un error no corresponde a ningún campo', () => {
    const r = separarErroresServidor({ '': ['El valor enviado no tiene un formato válido.'] })
    expect(r.porCampo).toEqual({})
    expect(r.hayErroresSinCampo).toBe(true)
  })

  it('trata un 400 sin errores por campo como error general', () => {
    expect(separarErroresServidor({}).hayErroresSinCampo).toBe(true)
  })
})
