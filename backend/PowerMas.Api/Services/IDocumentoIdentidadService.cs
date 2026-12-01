using PowerMas.Api.Models;

namespace PowerMas.Api.Services;

public interface IDocumentoIdentidadService
{
    Task<IEnumerable<DocumentoIdentidad>> ListarActivosAsync();
}
