using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using PowerMas.Api.Data;
using PowerMas.Api.Exceptions;
using PowerMas.Api.Models;

namespace PowerMas.Api.Repositories;

/// <summary>Acceso a datos de beneficiarios: cada método llama a un stored procedure con Dapper.</summary>
public class BeneficiarioRepository(IDbConnectionFactory db) : IBeneficiarioRepository
{
    // Códigos de SQL Server para violación de UNIQUE (constraint / índice)
    private const int ErrorUniqueConstraint = 2627;
    private const int ErrorUniqueIndex = 2601;

    public async Task<IEnumerable<Beneficiario>> ListarAsync()
    {
        using var conexion = db.CrearConexion();
        return await conexion.QueryAsync<Beneficiario>(
            "dbo.usp_Beneficiario_Listar",
            commandType: CommandType.StoredProcedure);
    }

    public async Task<Beneficiario?> ObtenerPorIdAsync(int id)
    {
        using var conexion = db.CrearConexion();
        return await conexion.QuerySingleOrDefaultAsync<Beneficiario>(
            "dbo.usp_Beneficiario_ObtenerPorId",
            new { Id = id },
            commandType: CommandType.StoredProcedure);
    }

    public async Task<bool> ExisteDocumentoAsync(int documentoIdentidadId, string numeroDocumento, int? excluirId)
    {
        using var conexion = db.CrearConexion();
        return await conexion.ExecuteScalarAsync<bool>(
            "dbo.usp_Beneficiario_ExisteDocumento",
            new { DocumentoIdentidadId = documentoIdentidadId, NumeroDocumento = numeroDocumento, ExcluirId = excluirId },
            commandType: CommandType.StoredProcedure);
    }

    public Task<int> InsertarAsync(Beneficiario b) =>
        EscribirAsync("dbo.usp_Beneficiario_Insertar", ParametrosEscritura(b));

    public async Task<bool> ActualizarAsync(Beneficiario b)
    {
        var parametros = ParametrosEscritura(b);
        parametros.Add("Id", b.Id);
        return await EscribirAsync("dbo.usp_Beneficiario_Actualizar", parametros) > 0;
    }

    public async Task<bool> EliminarAsync(int id)
    {
        using var conexion = db.CrearConexion();
        var filas = await conexion.ExecuteScalarAsync<int>(
            "dbo.usp_Beneficiario_Eliminar",
            new { Id = id },
            commandType: CommandType.StoredProcedure);
        return filas > 0;
    }

    /// <summary>
    /// Ejecuta un SP de escritura. Si dos usuarios guardan el mismo documento a la vez,
    /// la validación previa del servicio no lo detecta, pero el UNIQUE de la BD sí: se traduce a 409.
    /// </summary>
    private async Task<int> EscribirAsync(string procedimiento, DynamicParameters parametros)
    {
        using var conexion = db.CrearConexion();
        try
        {
            return await conexion.ExecuteScalarAsync<int>(procedimiento, parametros, commandType: CommandType.StoredProcedure);
        }
        catch (SqlException ex) when (ex.Number is ErrorUniqueConstraint or ErrorUniqueIndex)
        {
            throw new ConflictException("Ya existe un beneficiario registrado con ese tipo y número de documento.");
        }
    }

    /// <summary>Parámetros tipados igual que en la BD (varchar / char / date).</summary>
    private static DynamicParameters ParametrosEscritura(Beneficiario b)
    {
        var p = new DynamicParameters();
        p.Add("Nombres", b.Nombres, DbType.AnsiString, size: 100);
        p.Add("Apellidos", b.Apellidos, DbType.AnsiString, size: 100);
        p.Add("DocumentoIdentidadId", b.DocumentoIdentidadId, DbType.Int32);
        p.Add("NumeroDocumento", b.NumeroDocumento, DbType.AnsiString, size: 20);
        p.Add("FechaNacimiento", b.FechaNacimiento.Date, DbType.Date);
        p.Add("Sexo", b.Sexo, DbType.AnsiStringFixedLength, size: 1);
        return p;
    }
}
