import { Toast } from '../../components/ui/Toast'
import { Button } from '../../components/ui/Button'
import { claseControl } from '../../components/ui/campo'
import { Dialog } from '../../components/ui/Dialog'
import type { Beneficiario } from '../../types/beneficiario'
import { BeneficiarioForm } from './components/BeneficiarioForm'
import { ConfirmarEliminacion } from './components/ConfirmarEliminacion'
import { ListadoBeneficiarios } from './components/ListadoBeneficiarios'
import { useBeneficiarios, useDocumentosIdentidad, useEliminarBeneficiario } from './hooks'
import { useBeneficiariosUi } from './store'

export function BeneficiariosPage() {
  const beneficiarios = useBeneficiarios()
  const documentos = useDocumentosIdentidad()
  const eliminar = useEliminarBeneficiario()
  const ui = useBeneficiariosUi()
  const cerrarAviso = useBeneficiariosUi((s) => s.cerrarAviso)

  const total = beneficiarios.data?.length ?? 0
  const subtitulo = beneficiarios.isSuccess
    ? `${total} ${total === 1 ? 'persona registrada' : 'personas registradas'}`
    : 'Personas inscritas en el programa'

  function alGuardar(b: Beneficiario, esNuevo: boolean) {
    ui.cerrarPanel()
    ui.mostrarAviso({
      tipo: 'exito',
      mensaje: esNuevo ? `Se registró a ${b.nombres} ${b.apellidos}.` : 'Cambios guardados.',
    })
  }

  function confirmarEliminacion() {
    if (!ui.aEliminar) return
    eliminar.mutate(ui.aEliminar.id, {
      onSuccess: () => ui.mostrarAviso({ tipo: 'exito', mensaje: 'Beneficiario eliminado.' }),
      onError: (error) => ui.mostrarAviso({ tipo: 'error', mensaje: error.message }),
      onSettled: ui.cancelarEliminacion,
    })
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Beneficiarios</h1>
          <p className="mt-1 text-sm text-tenue">{subtitulo}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            aria-label="Buscar beneficiario"
            placeholder="Buscar por nombre o documento"
            value={ui.busqueda}
            onChange={(e) => ui.setBusqueda(e.target.value)}
            className={`${claseControl(false)} sm:w-72`}
          />
          <Button onClick={ui.abrirNuevo} disabled={!documentos.isSuccess} className="shrink-0">
            Registrar beneficiario
          </Button>
        </div>
      </div>

      <section className="mt-6 overflow-hidden rounded-lg border border-linea bg-white">
        <ListadoBeneficiarios
          consulta={beneficiarios}
          busqueda={ui.busqueda}
          onLimpiarBusqueda={() => ui.setBusqueda('')}
          onEditar={ui.abrirEdicion}
          onEliminar={ui.pedirEliminacion}
        />
      </section>

      {/* Si el listado también falló, ese mensaje ya explica el problema */}
      {documentos.isError && !beneficiarios.isError && (
        <p role="alert" className="mt-4 text-sm text-error">
          No se pudieron cargar los tipos de documento: {documentos.error.message}
        </p>
      )}

      <Dialog
        abierto={ui.panelAbierto}
        onCerrar={ui.cerrarPanel}
        posicion="lateral"
        etiqueta={ui.enEdicion ? 'Editar beneficiario' : 'Registrar beneficiario'}
      >
        <BeneficiarioForm
          key={ui.enEdicion?.id ?? 'nuevo'}
          beneficiario={ui.enEdicion}
          documentos={documentos.data ?? []}
          onGuardado={alGuardar}
          onCancelar={ui.cerrarPanel}
        />
      </Dialog>

      <Dialog abierto={ui.aEliminar !== null} onCerrar={ui.cancelarEliminacion} etiqueta="Confirmar eliminación">
        {ui.aEliminar && (
          <ConfirmarEliminacion
            beneficiario={ui.aEliminar}
            eliminando={eliminar.isPending}
            onConfirmar={confirmarEliminacion}
            onCancelar={ui.cancelarEliminacion}
          />
        )}
      </Dialog>

      {ui.aviso && <Toast tipo={ui.aviso.tipo} mensaje={ui.aviso.mensaje} onCerrar={cerrarAviso} />}
    </>
  )
}
