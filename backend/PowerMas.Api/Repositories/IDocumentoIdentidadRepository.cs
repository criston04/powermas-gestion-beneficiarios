using PowerMas.Api.Models;

namespace PowerMas.Api.Repositories;

public interface IDocumentoIdentidadRepository
{
    Task<IEnumerable<DocumentoIdentidad>> ListarActivosAsync();
    Task<DocumentoIdentidad?> ObtenerPorIdAsync(int id);
}
