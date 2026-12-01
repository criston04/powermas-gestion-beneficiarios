using System.Data;

namespace PowerMas.Api.Data;

/// <summary>Crea conexiones a la BD. Permite cambiar el motor o simularlo en pruebas.</summary>
public interface IDbConnectionFactory
{
    IDbConnection CrearConexion();
}
