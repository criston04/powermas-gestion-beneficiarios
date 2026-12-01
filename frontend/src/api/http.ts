const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

/** Error de la API con el código HTTP y, si es un 400, los errores por campo. */
export class ApiError extends Error {
  readonly status: number
  readonly errores: Record<string, string[]>

  constructor(status: number, mensaje: string, errores: Record<string, string[]> = {}) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status
    this.errores = errores
  }
}

/** Forma de las respuestas de error del backend (ProblemDetails). */
interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

/**
 * Envoltorio de fetch: agrega la URL base, serializa JSON
 * y convierte las respuestas de error en ApiError.
 */
export async function http<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  let respuesta: Response
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers },
    })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Verifique que la API esté en ejecución.')
  }

  if (!respuesta.ok) {
    const problema: ProblemDetails = await respuesta.json().catch(() => ({}))
    throw new ApiError(
      respuesta.status,
      problema.detail ?? problema.title ?? `Error ${respuesta.status}`,
      problema.errors,
    )
  }

  // 204 No Content (ej. al eliminar) no trae cuerpo
  if (respuesta.status === 204) return undefined as T
  return respuesta.json() as Promise<T>
}
