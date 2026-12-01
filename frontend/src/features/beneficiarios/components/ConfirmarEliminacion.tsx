import { Button } from '../../../components/ui/Button'
import type { Beneficiario } from '../../../types/beneficiario'

interface Props {
  beneficiario: Beneficiario
  eliminando: boolean
  onConfirmar: () => void
  onCancelar: () => void
}

export function ConfirmarEliminacion({ beneficiario, eliminando, onConfirmar, onCancelar }: Props) {
  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold">
        ¿Eliminar a {beneficiario.nombres} {beneficiario.apellidos}?
      </h2>
      <p className="mt-2 text-sm text-tenue">
        Se borrará su registro con {beneficiario.documentoAbreviatura} {beneficiario.numeroDocumento}. Esta acción no se
        puede deshacer.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variante="secundario" onClick={onCancelar} autoFocus>
          Cancelar
        </Button>
        <Button variante="peligro" onClick={onConfirmar} cargando={eliminando}>
          Eliminar
        </Button>
      </div>
    </div>
  )
}
