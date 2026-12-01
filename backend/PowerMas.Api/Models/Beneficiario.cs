namespace PowerMas.Api.Models;

public class Beneficiario
{
    public int Id { get; set; }
    public string Nombres { get; set; } = string.Empty;
    public string Apellidos { get; set; } = string.Empty;
    public int DocumentoIdentidadId { get; set; }
    public string NumeroDocumento { get; set; } = string.Empty;
    public DateTime FechaNacimiento { get; set; }

    /// <summary>"M" = Masculino, "F" = Femenino.</summary>
    public string Sexo { get; set; } = string.Empty;

    // Datos del tipo de documento (vienen del JOIN en los SP de lectura)
    public string? DocumentoNombre { get; set; }
    public string? DocumentoAbreviatura { get; set; }
    public string? DocumentoPais { get; set; }

    // Reglas del tipo de documento: el formulario las usa al editar aunque el tipo
    // ya no esté activo (y por eso no venga en la lista de documentos activos)
    public int? DocumentoLongitud { get; set; }
    public bool? DocumentoSoloNumeros { get; set; }
    public bool? DocumentoActivo { get; set; }
}
