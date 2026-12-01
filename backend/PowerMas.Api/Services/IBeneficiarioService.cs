using PowerMas.Api.DTOs;
using PowerMas.Api.Models;

namespace PowerMas.Api.Services;

public interface IBeneficiarioService
{
    Task<IEnumerable<Beneficiario>> ListarAsync();
    Task<Beneficiario> ObtenerPorIdAsync(int id);
    Task<Beneficiario> CrearAsync(BeneficiarioRequest request);
    Task<Beneficiario> ActualizarAsync(int id, BeneficiarioRequest request);
    Task EliminarAsync(int id);
}
