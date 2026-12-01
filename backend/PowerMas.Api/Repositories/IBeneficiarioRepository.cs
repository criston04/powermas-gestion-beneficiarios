using PowerMas.Api.Models;

namespace PowerMas.Api.Repositories;

public interface IBeneficiarioRepository
{
    Task<IEnumerable<Beneficiario>> ListarAsync();
    Task<Beneficiario?> ObtenerPorIdAsync(int id);

    /// <summary>True si otro beneficiario ya usa ese tipo + número. excluirId ignora al propio registro al editar.</summary>
    Task<bool> ExisteDocumentoAsync(int documentoIdentidadId, string numeroDocumento, int? excluirId);

    /// <summary>Inserta y devuelve el Id generado.</summary>
    Task<int> InsertarAsync(Beneficiario beneficiario);

    /// <summary>Devuelve false si no existía el registro.</summary>
    Task<bool> ActualizarAsync(Beneficiario beneficiario);

    /// <summary>Devuelve false si no existía el registro.</summary>
    Task<bool> EliminarAsync(int id);
}
