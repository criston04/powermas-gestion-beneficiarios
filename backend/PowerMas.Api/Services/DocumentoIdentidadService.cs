using PowerMas.Api.Models;
using PowerMas.Api.Repositories;

namespace PowerMas.Api.Services;

public class DocumentoIdentidadService(IDocumentoIdentidadRepository documentos) : IDocumentoIdentidadService
{
    public Task<IEnumerable<DocumentoIdentidad>> ListarActivosAsync() => documentos.ListarActivosAsync();
}
