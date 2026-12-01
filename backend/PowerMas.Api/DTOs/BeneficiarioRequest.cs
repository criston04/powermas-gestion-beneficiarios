namespace PowerMas.Api.DTOs;

/// <summary>
/// Datos que llegan del frontend para crear o editar un beneficiario.
/// Todo es nullable a propósito: así las reglas de obligatoriedad las valida
/// BeneficiarioValidator y el usuario recibe mensajes claros por campo.
/// </summary>
public class BeneficiarioRequest
{
    public string? Nombres { get; set; }
    public string? Apellidos { get; set; }
    public int? DocumentoIdentidadId { get; set; }
    public string? NumeroDocumento { get; set; }
    public DateTime? FechaNacimiento { get; set; }
    public string? Sexo { get; set; }
}
