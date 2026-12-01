import type { Sexo } from '../../../types/beneficiario'

interface Props {
  valor: Sexo | ''
  error?: string
  onChange: (valor: Sexo) => void
}

const OPCIONES: ReadonlyArray<[Sexo, string]> = [
  ['F', 'Femenino'],
  ['M', 'Masculino'],
]

export function SexoField({ valor, error, onChange }: Props) {
  const borde = error ? 'border-error' : 'border-linea'

  return (
    <fieldset aria-describedby={error ? 'sexo-error' : undefined}>
      <legend className="mb-1.5 block text-sm font-medium">Sexo</legend>
      <div className="flex gap-2">
        {OPCIONES.map(([opcion, texto]) => (
          <label
            key={opcion}
            className={`flex flex-1 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm
              has-checked:border-marca has-checked:bg-marca-suave has-focus-visible:outline-2 has-focus-visible:outline-acento ${borde}`}
          >
            <input
              type="radio"
              name="sexo"
              value={opcion}
              checked={valor === opcion}
              onChange={() => onChange(opcion)}
              aria-invalid={error ? true : undefined}
              className="accent-marca"
            />
            {texto}
          </label>
        ))}
      </div>
      {error && (
        <p id="sexo-error" className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </fieldset>
  )
}
