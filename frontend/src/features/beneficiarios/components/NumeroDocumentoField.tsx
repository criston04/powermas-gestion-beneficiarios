import { ariaCampo, claseControl } from '../../../components/ui/campo'
import { Field } from '../../../components/ui/Field'
import type { DocumentoIdentidad } from '../../../types/documentoIdentidad'
import { describirFormato, limpiarNumeroDocumento } from '../validacion'

interface Props {
  valor: string
  documento: DocumentoIdentidad | undefined
  error?: string
  onChange: (valor: string) => void
  onBlur: () => void
}

/**
 * Campo de número de documento con validación condicional:
 * su formato (longitud y si acepta letras) depende del tipo elegido.
 * Las casillas de abajo muestran cuántos caracteres faltan.
 */
export function NumeroDocumentoField({ valor, documento, error, onChange, onBlur }: Props) {
  const id = 'numeroDocumento'
  const completo = documento !== undefined && valor.length === documento.longitud

  const ayuda = documento ? (
    <div>
      <div className="mb-1.5 flex gap-1" aria-hidden>
        {Array.from({ length: documento.longitud }, (_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < valor.length ? (completo ? 'bg-exito' : 'bg-marca') : 'bg-linea'
            }`}
          />
        ))}
      </div>
      <div className="flex justify-between gap-2">
        <span>
          {documento.abreviatura} de {documento.pais}: {describirFormato(documento)}
        </span>
        <span className="tabular-nums">
          {valor.length} de {documento.longitud}
        </span>
      </div>
    </div>
  ) : (
    // Si ya hay error, ese mismo texto se muestra como error: no se repite como ayuda
    !error && 'Seleccione primero el tipo de documento.'
  )

  return (
    <Field id={id} etiqueta="Número de documento" error={error} ayuda={ayuda}>
      <input
        {...ariaCampo(id, error, true)}
        name={id}
        type="text"
        autoComplete="off"
        disabled={!documento}
        value={valor}
        // Solo deja escribir caracteres válidos para el tipo elegido
        onChange={(e) => onChange(limpiarNumeroDocumento(e.target.value, documento))}
        onBlur={onBlur}
        inputMode={documento?.soloNumeros ? 'numeric' : 'text'}
        maxLength={documento?.longitud}
        placeholder={documento ? describirFormato(documento) : ''}
        className={`${claseControl(!!error)} font-medium tracking-wider tabular-nums`}
      />
    </Field>
  )
}
