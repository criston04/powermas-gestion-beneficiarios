import { ariaCampo, claseControl } from '../../../components/ui/campo'
import { Field } from '../../../components/ui/Field'
import type { DocumentoIdentidad } from '../../../types/documentoIdentidad'

interface Props {
  valor: string
  documentos: DocumentoIdentidad[]
  error?: string
  onChange: (id: string) => void
  onBlur: () => void
}

const id = 'documentoIdentidadId'

/** Agrupa los documentos por país para mostrarlos con <optgroup>. */
function agruparPorPais(documentos: DocumentoIdentidad[]) {
  const grupos = new Map<string, DocumentoIdentidad[]>()
  for (const d of documentos) grupos.set(d.pais, [...(grupos.get(d.pais) ?? []), d])
  return grupos
}

export function TipoDocumentoField({ valor, documentos, error, onChange, onBlur }: Props) {
  return (
    <Field id={id} etiqueta="Tipo de documento" error={error}>
      <select
        {...ariaCampo(id, error)}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={claseControl(!!error)}
      >
        <option value="">Seleccione un tipo de documento</option>
        {[...agruparPorPais(documentos)].map(([pais, docs]) => (
          <optgroup key={pais} label={pais}>
            {docs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nombre} ({d.abreviatura}){d.activo ? '' : ' (inactivo)'}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </Field>
  )
}
