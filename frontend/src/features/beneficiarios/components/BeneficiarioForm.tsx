import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { ApiError } from '../../../api/http'
import { Button } from '../../../components/ui/Button'
import { ariaCampo, claseControl } from '../../../components/ui/campo'
import { Field } from '../../../components/ui/Field'
import { aFechaInput, hoyISO } from '../../../lib/fechas'
import type {
  Beneficiario,
  BeneficiarioFormValues,
  BeneficiarioRequest,
  ErroresFormulario,
} from '../../../types/beneficiario'
import type { DocumentoIdentidad } from '../../../types/documentoIdentidad'
import { documentosParaFormulario, separarErroresServidor } from '../formulario'
import { useGuardarBeneficiario } from '../hooks'
import { validarBeneficiario } from '../validacion'
import { NumeroDocumentoField } from './NumeroDocumentoField'
import { SexoField } from './SexoField'
import { TipoDocumentoField } from './TipoDocumentoField'

type Campo = keyof BeneficiarioFormValues

interface Props {
  beneficiario: Beneficiario | null
  documentos: DocumentoIdentidad[]
  onGuardado: (beneficiario: Beneficiario, esNuevo: boolean) => void
  onCancelar: () => void
}

const VACIO: BeneficiarioFormValues = {
  nombres: '',
  apellidos: '',
  documentoIdentidadId: '',
  numeroDocumento: '',
  fechaNacimiento: '',
  sexo: '',
}

function aValores(b: Beneficiario | null): BeneficiarioFormValues {
  if (!b) return VACIO
  return {
    nombres: b.nombres,
    apellidos: b.apellidos,
    documentoIdentidadId: String(b.documentoIdentidadId),
    numeroDocumento: b.numeroDocumento,
    fechaNacimiento: aFechaInput(b.fechaNacimiento),
    sexo: b.sexo,
  }
}

function aRequest(v: BeneficiarioFormValues): BeneficiarioRequest {
  return {
    nombres: v.nombres.trim(),
    apellidos: v.apellidos.trim(),
    documentoIdentidadId: v.documentoIdentidadId ? Number(v.documentoIdentidadId) : null,
    numeroDocumento: v.numeroDocumento.trim(),
    fechaNacimiento: v.fechaNacimiento || null,
    sexo: v.sexo,
  }
}

export function BeneficiarioForm({ beneficiario, documentos: activos, onGuardado, onCancelar }: Props) {
  const esNuevo = beneficiario === null
  const [valores, setValores] = useState(() => aValores(beneficiario))
  const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({})
  const [intentoEnviar, setIntentoEnviar] = useState(false)
  const [erroresServidor, setErroresServidor] = useState<ErroresFormulario>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const guardar = useGuardarBeneficiario()

  const documentos = useMemo(() => documentosParaFormulario(activos, beneficiario), [activos, beneficiario])
  const documento = documentos.find((d) => String(d.id) === valores.documentoIdentidadId)
  const errores = useMemo(() => validarBeneficiario(valores, documento, hoyISO()), [valores, documento])

  // El error del servidor tiene prioridad; el local se muestra si ya tocó el campo o intentó guardar
  const errorDe = (campo: Campo) =>
    erroresServidor[campo] ?? (tocados[campo] || intentoEnviar ? errores[campo] : undefined)

  const tocar = (campo: Campo) => setTocados((t) => ({ ...t, [campo]: true }))

  function cambiar(campo: Campo, valor: string) {
    setValores((v) => ({ ...v, [campo]: valor }))
    setErroresServidor((e) => ({ ...e, [campo]: undefined }))
  }

  function cambiarTipoDocumento(id: string) {
    cambiar('documentoIdentidadId', id)
    tocar('documentoIdentidadId')
    // El número ya escrito se revalida con las reglas del nuevo tipo
    if (valores.numeroDocumento) tocar('numeroDocumento')
    setErroresServidor((e) => ({ ...e, numeroDocumento: undefined }))
  }

  function mostrarErrorDelServidor(error: Error) {
    if (error instanceof ApiError && error.status === 409) {
      setErroresServidor({ numeroDocumento: error.message })
      return
    }
    if (error instanceof ApiError && error.status === 400) {
      const { porCampo, hayErroresSinCampo } = separarErroresServidor(error.errores)
      setErroresServidor(porCampo)
      if (hayErroresSinCampo) setErrorGeneral(error.message)
      return
    }
    setErrorGeneral(error.message)
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formulario = e.currentTarget
    setIntentoEnviar(true)
    setErrorGeneral(null)

    if (Object.keys(errores).length > 0) {
      // Foco al primer campo con error, tras el render que lo marca en rojo
      requestAnimationFrame(() => formulario.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }

    guardar.mutate(
      { id: beneficiario?.id ?? null, datos: aRequest(valores) },
      { onSuccess: (guardado) => onGuardado(guardado, esNuevo), onError: mostrarErrorDelServidor },
    )
  }

  /** Props comunes de los inputs de texto. */
  const propsTexto = (campo: Campo) => ({
    ...ariaCampo(campo, errorDe(campo)),
    value: valores[campo],
    onChange: (e: ChangeEvent<HTMLInputElement>) => cambiar(campo, e.target.value),
    onBlur: () => tocar(campo),
    className: claseControl(!!errorDe(campo)),
  })

  return (
    <form onSubmit={enviar} noValidate className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-4 border-b border-linea px-6 py-5">
        <div>
          <h2 className="text-lg font-semibold">{esNuevo ? 'Registrar beneficiario' : 'Editar beneficiario'}</h2>
          <p className="mt-0.5 text-sm text-tenue">Todos los campos son obligatorios.</p>
        </div>
        <Button variante="texto" onClick={onCancelar} aria-label="Cerrar formulario" className="-mr-2">
          Cerrar
        </Button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
        {errorGeneral && (
          <p role="alert" className="rounded-md border border-error/30 bg-error-suave px-3 py-2.5 text-sm text-error">
            {errorGeneral}
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="nombres" etiqueta="Nombres" error={errorDe('nombres')}>
            <input {...propsTexto('nombres')} autoComplete="given-name" maxLength={100} />
          </Field>
          <Field id="apellidos" etiqueta="Apellidos" error={errorDe('apellidos')}>
            <input {...propsTexto('apellidos')} autoComplete="family-name" maxLength={100} />
          </Field>
        </div>

        <fieldset className="space-y-5 rounded-lg border border-linea bg-fondo/60 p-4">
          <legend className="px-1 text-sm font-semibold">Documento de identidad</legend>
          <TipoDocumentoField
            valor={valores.documentoIdentidadId}
            documentos={documentos}
            error={errorDe('documentoIdentidadId')}
            onChange={cambiarTipoDocumento}
            onBlur={() => tocar('documentoIdentidadId')}
          />
          <NumeroDocumentoField
            valor={valores.numeroDocumento}
            documento={documento}
            error={errorDe('numeroDocumento')}
            onChange={(v) => cambiar('numeroDocumento', v)}
            onBlur={() => tocar('numeroDocumento')}
          />
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="fechaNacimiento" etiqueta="Fecha de nacimiento" error={errorDe('fechaNacimiento')}>
            <input {...propsTexto('fechaNacimiento')} type="date" max={hoyISO()} />
          </Field>
          <SexoField
            valor={valores.sexo}
            error={errorDe('sexo')}
            onChange={(sexo) => {
              cambiar('sexo', sexo)
              tocar('sexo')
            }}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-linea px-6 py-4">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" cargando={guardar.isPending}>
          {esNuevo ? 'Registrar beneficiario' : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  )
}
