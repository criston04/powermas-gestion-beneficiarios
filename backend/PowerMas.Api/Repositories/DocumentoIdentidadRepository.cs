using System.Data;
using Dapper;
using PowerMas.Api.Data;
using PowerMas.Api.Models;

namespace PowerMas.Api.Repositories;

public class DocumentoIdentidadRepository(IDbConnectionFactory db) : IDocumentoIdentidadRepository
{
    public async Task<IEnumerable<DocumentoIdentidad>> ListarActivosAsync()
    {
        using var conexion = db.CrearConexion();
        return await conexion.QueryAsync<DocumentoIdentidad>(
            "dbo.usp_DocumentoIdentidad_ListarActivos",
            commandType: CommandType.StoredProcedure);
    }

    public async Task<DocumentoIdentidad?> ObtenerPorIdAsync(int id)
    {
        using var conexion = db.CrearConexion();
        return await conexion.QuerySingleOrDefaultAsync<DocumentoIdentidad>(
            "dbo.usp_DocumentoIdentidad_ObtenerPorId",
            new { Id = id },
            commandType: CommandType.StoredProcedure);
    }
}
