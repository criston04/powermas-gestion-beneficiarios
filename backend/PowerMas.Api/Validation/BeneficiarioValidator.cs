using PowerMas.Api.DTOs;
using PowerMas.Api.Models;

namespace PowerMas.Api.Validation;

/// <summary>
/// Reglas del beneficiario. Clase pura (no toca la BD) para probarla fácilmente.
/// El frontend tiene las mismas reglas en src/features/beneficiarios/validacion.ts.
/// Los duplicados los valida BeneficiarioService porque necesitan consultar la BD.
/// </summary>
public static class BeneficiarioValidator
{
    public const int MaxNombres = 100;
    public const int MaxApellidos = 100;

    /// <param name="hoy">Se recibe como parámetro para poder probar la regla de fecha futura.</param>
    /// <param name="documentoActualId">Al editar, permite conservar un tipo que luego fue desactivado.</param>
    /// <returns>Errores por campo en camelCase. Vacío si todo es válido.</returns>
    public static Dictionary<string, string[]> Validar(
        BeneficiarioRequest request, DocumentoIdentidad? documento, DateTime hoy, int? documentoActualId = null)
    {
        var errores = new Dictionary<string, string?>
        {
            ["nombres"] = ValidarTexto(request.Nombres, "Los nombres", MaxNombres),
            ["apellidos"] = ValidarTexto(request.Apellidos, "Los apellidos", MaxApellidos),
            ["documentoIdentidadId"] = ValidarTipoDocumento(request.DocumentoIdentidadId, documento, documentoActualId),
            ["numeroDocumento"] = ValidarNumero(request.NumeroDocumento, documento),
            ["fechaNacimiento"] = ValidarFechaNacimiento(request.FechaNacimiento, hoy),
            ["sexo"] = ValidarSexo(request.Sexo)
        };

        return errores
            .Where(e => e.Value is not null)
            .ToDictionary(e => e.Key, e => new[] { e.Value! });
    }

    /// <summary>Valida longitud y formato del número según el tipo de documento. Null si es válido.</summary>
    public static string? ValidarNumeroDocumento(string numero, DocumentoIdentidad documento)
    {
        var formatoOk = documento.SoloNumeros
            ? numero.All(char.IsAsciiDigit)
            : numero.All(char.IsAsciiLetterOrDigit);

        var esValido = formatoOk && numero.Length == documento.Longitud;
        return esValido ? null : $"El {documento.Abreviatura} debe tener {DescribirFormato(documento)}.";
    }

    /// <summary>Formato esperado, ej. "8 dígitos" o "9 caracteres alfanuméricos".</summary>
    public static string DescribirFormato(DocumentoIdentidad documento) =>
        documento.SoloNumeros
            ? $"{documento.Longitud} dígitos"
            : $"{documento.Longitud} caracteres alfanuméricos";

    private static string? ValidarTexto(string? valor, string campo, int maximo)
    {
        if (string.IsNullOrWhiteSpace(valor)) return $"{campo} son obligatorios.";
        return valor.Length > maximo ? $"{campo} no pueden superar {maximo} caracteres." : null;
    }

    private static string? ValidarTipoDocumento(int? id, DocumentoIdentidad? documento, int? documentoActualId)
    {
        if (id is null) return "El tipo de documento es obligatorio.";
        if (documento is null) return "El tipo de documento seleccionado no existe.";

        var eligeTipoInactivo = !documento.Activo && documento.Id != documentoActualId;
        return eligeTipoInactivo ? "El tipo de documento seleccionado no está activo." : null;
    }

    private static string? ValidarNumero(string? numero, DocumentoIdentidad? documento)
    {
        if (string.IsNullOrWhiteSpace(numero)) return "El número de documento es obligatorio.";

        // Sin tipo válido no hay reglas de formato que aplicar (ese error ya se reporta en su campo)
        return documento is null ? null : ValidarNumeroDocumento(numero, documento);
    }

    private static string? ValidarFechaNacimiento(DateTime? fecha, DateTime hoy)
    {
        if (fecha is null) return "La fecha de nacimiento es obligatoria.";
        return fecha.Value.Date > hoy.Date ? "La fecha de nacimiento no puede ser futura." : null;
    }

    private static string? ValidarSexo(string? sexo)
    {
        if (string.IsNullOrWhiteSpace(sexo)) return "El sexo es obligatorio.";
        return sexo is "M" or "F" ? null : "El sexo debe ser M (Masculino) o F (Femenino).";
    }
}
