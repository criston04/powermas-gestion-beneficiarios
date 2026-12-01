using PowerMas.Api.DTOs;
using PowerMas.Api.Exceptions;
using PowerMas.Api.Models;
using PowerMas.Api.Repositories;
using PowerMas.Api.Validation;

namespace PowerMas.Api.Services;

/// <summary>
/// Lógica de negocio de beneficiarios: normaliza, valida y decide qué excepción lanzar.
/// El controlador solo traduce HTTP.
/// </summary>
public class BeneficiarioService(
    IBeneficiarioRepository beneficiarios,
    IDocumentoIdentidadRepository documentos) : IBeneficiarioService
{
    public Task<IEnumerable<Beneficiario>> ListarAsync() => beneficiarios.ListarAsync();

    public async Task<Beneficiario> ObtenerPorIdAsync(int id) =>
        await beneficiarios.ObtenerPorIdAsync(id) ?? throw NoEncontrado(id);

    public async Task<Beneficiario> CrearAsync(BeneficiarioRequest request)
    {
        var beneficiario = await PrepararAsync(request, existente: null);
        var nuevoId = await beneficiarios.InsertarAsync(beneficiario);

        // Se relee para devolver también los datos del tipo de documento (JOIN)
        return await ObtenerPorIdAsync(nuevoId);
    }

    public async Task<Beneficiario> ActualizarAsync(int id, BeneficiarioRequest request)
    {
        var existente = await ObtenerPorIdAsync(id);
        var beneficiario = await PrepararAsync(request, existente);
        beneficiario.Id = id;

        if (!await beneficiarios.ActualizarAsync(beneficiario)) throw NoEncontrado(id);

        return await ObtenerPorIdAsync(id);
    }

    public async Task EliminarAsync(int id)
    {
        if (!await beneficiarios.EliminarAsync(id)) throw NoEncontrado(id);
    }

    /// <summary>Normaliza, valida campos (400) y duplicados (409). Devuelve la entidad lista para guardar.</summary>
    /// <param name="existente">El registro actual al editar; null al crear.</param>
    private async Task<Beneficiario> PrepararAsync(BeneficiarioRequest request, Beneficiario? existente)
    {
        var datos = Normalizar(request);
        var documento = await BuscarDocumentoAsync(datos.DocumentoIdentidadId);

        var errores = BeneficiarioValidator.Validar(datos, documento, DateTime.Today, existente?.DocumentoIdentidadId);
        if (errores.Count > 0) throw new ValidationException(errores);

        var beneficiario = AEntidad(datos);
        var duplicado = await beneficiarios.ExisteDocumentoAsync(
            beneficiario.DocumentoIdentidadId, beneficiario.NumeroDocumento, existente?.Id);

        if (duplicado)
            throw new ConflictException(
                $"Ya existe un beneficiario registrado con {documento!.Abreviatura} {beneficiario.NumeroDocumento}.");

        return beneficiario;
    }

    private async Task<DocumentoIdentidad?> BuscarDocumentoAsync(int? id) =>
        id is int docId ? await documentos.ObtenerPorIdAsync(docId) : null;

    /// <summary>Quita espacios sobrantes y pasa a mayúsculas el número y el sexo.</summary>
    private static BeneficiarioRequest Normalizar(BeneficiarioRequest r) => new()
    {
        Nombres = r.Nombres?.Trim(),
        Apellidos = r.Apellidos?.Trim(),
        DocumentoIdentidadId = r.DocumentoIdentidadId,
        NumeroDocumento = r.NumeroDocumento?.Trim().ToUpperInvariant(),
        FechaNacimiento = r.FechaNacimiento,
        Sexo = r.Sexo?.Trim().ToUpperInvariant()
    };

    /// <summary>Solo se llama tras validar, por eso los campos obligatorios tienen valor.</summary>
    private static Beneficiario AEntidad(BeneficiarioRequest datos) => new()
    {
        Nombres = datos.Nombres!,
        Apellidos = datos.Apellidos!,
        DocumentoIdentidadId = datos.DocumentoIdentidadId!.Value,
        NumeroDocumento = datos.NumeroDocumento!,
        FechaNacimiento = datos.FechaNacimiento!.Value.Date,
        Sexo = datos.Sexo!
    };

    private static NotFoundException NoEncontrado(int id) => new($"No existe un beneficiario con Id {id}.");
}
