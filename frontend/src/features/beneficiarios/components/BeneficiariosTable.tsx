import { Button } from '../../../components/ui/Button'
import { calcularEdad, formatearFecha } from '../../../lib/fechas'
import type { Beneficiario } from '../../../types/beneficiario'

interface Props {
  beneficiarios: Beneficiario[]
  onEditar: (beneficiario: Beneficiario) => void
  onEliminar: (beneficiario: Beneficiario) => void
}

const SEXO = { F: 'Femenino', M: 'Masculino' } as const

export function BeneficiariosTable({ beneficiarios, onEditar, onEliminar }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-linea bg-fondo/70 text-tenue">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Beneficiario</th>
            <th scope="col" className="px-4 py-3 font-medium">Documento</th>
            <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Nacimiento</th>
            <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">Sexo</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-linea">
          {beneficiarios.map((b) => (
            <tr key={b.id} className="hover:bg-fondo/50">
              <td className="px-4 py-3">
                <p className="font-semibold">{b.apellidos}</p>
                <p className="text-tenue">{b.nombres}</p>
              </td>
              <td className="px-4 py-3">
                <p className="font-medium tabular-nums">
                  <span className="mr-1.5 rounded bg-marca-suave px-1.5 py-0.5 text-xs font-semibold text-marca">
                    {b.documentoAbreviatura}
                  </span>
                  {b.numeroDocumento}
                </p>
                <p className="mt-0.5 text-tenue">{b.documentoPais}</p>
              </td>
              <td className="hidden px-4 py-3 tabular-nums md:table-cell">
                <p>{formatearFecha(b.fechaNacimiento)}</p>
                <p className="text-tenue">{calcularEdad(b.fechaNacimiento)} años</p>
              </td>
              <td className="hidden px-4 py-3 sm:table-cell">{SEXO[b.sexo]}</td>
              <td className="px-4 py-3">
                <div className="flex flex-col items-end gap-1 sm:flex-row sm:justify-end">
                  <Button variante="texto" onClick={() => onEditar(b)} aria-label={`Editar a ${b.nombres} ${b.apellidos}`}>
                    Editar
                  </Button>
                  <Button
                    variante="texto"
                    onClick={() => onEliminar(b)}
                    aria-label={`Eliminar a ${b.nombres} ${b.apellidos}`}
                    className="text-error hover:bg-error-suave"
                  >
                    Eliminar
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
