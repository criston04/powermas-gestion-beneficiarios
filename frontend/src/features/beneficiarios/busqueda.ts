import type { Beneficiario } from '../../types/beneficiario'

/** Quita tildes y pasa a minúsculas para buscar sin importar acentos. */
const normalizar = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Filtra por nombres, apellidos o número de documento. Cada palabra buscada debe aparecer. */
export function filtrarBeneficiarios(lista: Beneficiario[], busqueda: string): Beneficiario[] {
  const palabras = normalizar(busqueda.trim()).split(/\s+/).filter(Boolean)
  if (palabras.length === 0) return lista

  return lista.filter((b) => {
    const texto = normalizar(`${b.nombres} ${b.apellidos} ${b.numeroDocumento}`)
    return palabras.every((palabra) => texto.includes(palabra))
  })
}
