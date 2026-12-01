using System.Data;
using Microsoft.Data.SqlClient;

namespace PowerMas.Api.Data;

public class SqlConnectionFactory(IConfiguration configuration) : IDbConnectionFactory
{
    private readonly string _connectionString = configuration.GetConnectionString("PowerMasDb")
        ?? throw new InvalidOperationException("Falta la cadena de conexión 'PowerMasDb' en appsettings.json.");

    // Dapper abre y cierra la conexión por nosotros en cada llamada
    public IDbConnection CrearConexion() => new SqlConnection(_connectionString);
}
