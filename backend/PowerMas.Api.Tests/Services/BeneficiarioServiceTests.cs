using Moq;
using PowerMas.Api.Exceptions;
using PowerMas.Api.Models;
using PowerMas.Api.Repositories;
using PowerMas.Api.Services;

namespace PowerMas.Api.Tests.Services;

public class BeneficiarioServiceTests
{
    private readonly Mock<IBeneficiarioRepository> _beneficiarios = new();
    private readonly Mock<IDocumentoIdentidadRepository> _documentos = new();
    private readonly BeneficiarioService _service;

    public BeneficiarioServiceTests()
    {
        _documentos.Setup(r => r.ObtenerPorIdAsync(1)).ReturnsAsync(TestData.DniPeru());
        _documentos.Setup(r => r.ObtenerPorIdAsync(4)).ReturnsAsync(TestData.DniEspana());
        _service = new BeneficiarioService(_beneficiarios.Object, _documentos.Object);
    }

    [Fact]
    public async Task ObtenerPorId_CuandoNoExiste_LanzaNotFound()
    {
        _beneficiarios.Setup(r => r.ObtenerPorIdAsync(7)).ReturnsAsync((Beneficiario?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _service.ObtenerPorIdAsync(7));
    }

    [Fact]
    public async Task Crear_ConDocumentoDuplicado_LanzaConflict()
    {
        _beneficiarios.Setup(r => r.ExisteDocumentoAsync(1, "45879632", null)).ReturnsAsync(true);

        await Assert.ThrowsAsync<ConflictException>(() => _service.CrearAsync(TestData.RequestValido()));
        _beneficiarios.Verify(r => r.InsertarAsync(It.IsAny<Beneficiario>()), Times.Never);
    }

    [Fact]
    public async Task Crear_ConDatosInvalidos_LanzaValidacionSinTocarLaBase()
    {
        var request = TestData.RequestValido(numero: "123");

        var ex = await Assert.ThrowsAsync<ValidationException>(() => _service.CrearAsync(request));

        Assert.True(ex.Errores.ContainsKey("numeroDocumento"));
        _beneficiarios.Verify(r => r.InsertarAsync(It.IsAny<Beneficiario>()), Times.Never);
    }

    [Fact]
    public async Task Crear_ConTipoDocumentoInexistente_LanzaValidacion()
    {
        _documentos.Setup(r => r.ObtenerPorIdAsync(99)).ReturnsAsync((DocumentoIdentidad?)null);

        var ex = await Assert.ThrowsAsync<ValidationException>(
            () => _service.CrearAsync(TestData.RequestValido(documentoId: 99)));

        Assert.True(ex.Errores.ContainsKey("documentoIdentidadId"));
    }

    [Fact]
    public async Task Crear_RecortaEspaciosYNormalizaMayusculasAntesDeGuardar()
    {
        var request = TestData.RequestValido(documentoId: 4, numero: "  12345678z ");
        request.Nombres = "  Lucía ";
        request.Sexo = "f";
        _beneficiarios.Setup(r => r.InsertarAsync(It.IsAny<Beneficiario>())).ReturnsAsync(10);
        _beneficiarios.Setup(r => r.ObtenerPorIdAsync(10)).ReturnsAsync(new Beneficiario { Id = 10 });

        var creado = await _service.CrearAsync(request);

        Assert.Equal(10, creado.Id);
        _beneficiarios.Verify(r => r.InsertarAsync(It.Is<Beneficiario>(b =>
            b.NumeroDocumento == "12345678Z" && b.Nombres == "Lucía" && b.Sexo == "F")));
    }

    [Fact]
    public async Task Actualizar_CuandoNoExiste_LanzaNotFound()
    {
        _beneficiarios.Setup(r => r.ObtenerPorIdAsync(5)).ReturnsAsync((Beneficiario?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _service.ActualizarAsync(5, TestData.RequestValido()));
    }

    [Fact]
    public async Task Actualizar_SinCambiarDocumento_ExcluyeSuPropioIdAlBuscarDuplicados()
    {
        _beneficiarios.Setup(r => r.ObtenerPorIdAsync(3)).ReturnsAsync(new Beneficiario { Id = 3 });
        _beneficiarios.Setup(r => r.ExisteDocumentoAsync(1, "45879632", 3)).ReturnsAsync(false);
        _beneficiarios.Setup(r => r.ActualizarAsync(It.IsAny<Beneficiario>())).ReturnsAsync(true);

        await _service.ActualizarAsync(3, TestData.RequestValido());

        _beneficiarios.Verify(r => r.ExisteDocumentoAsync(1, "45879632", 3));
        _beneficiarios.Verify(r => r.ActualizarAsync(It.Is<Beneficiario>(b => b.Id == 3)));
    }

    [Fact]
    public async Task Actualizar_ConservandoUnTipoDeDocumentoQueFueDesactivado_Guarda()
    {
        var inactivo = TestData.DniPeru();
        inactivo.Activo = false;
        _documentos.Setup(r => r.ObtenerPorIdAsync(1)).ReturnsAsync(inactivo);
        _beneficiarios.Setup(r => r.ObtenerPorIdAsync(3)).ReturnsAsync(new Beneficiario { Id = 3, DocumentoIdentidadId = 1 });
        _beneficiarios.Setup(r => r.ActualizarAsync(It.IsAny<Beneficiario>())).ReturnsAsync(true);

        await _service.ActualizarAsync(3, TestData.RequestValido());

        _beneficiarios.Verify(r => r.ActualizarAsync(It.Is<Beneficiario>(b => b.Id == 3)));
    }

    [Fact]
    public async Task Actualizar_CambiandoAUnTipoDeDocumentoInactivo_LanzaValidacion()
    {
        var inactivo = TestData.DniPeru();
        inactivo.Activo = false;
        _documentos.Setup(r => r.ObtenerPorIdAsync(1)).ReturnsAsync(inactivo);
        _beneficiarios.Setup(r => r.ObtenerPorIdAsync(3)).ReturnsAsync(new Beneficiario { Id = 3, DocumentoIdentidadId = 4 });

        await Assert.ThrowsAsync<ValidationException>(() => _service.ActualizarAsync(3, TestData.RequestValido()));
    }

    [Fact]
    public async Task Eliminar_CuandoNoExiste_LanzaNotFound()
    {
        _beneficiarios.Setup(r => r.EliminarAsync(8)).ReturnsAsync(false);

        await Assert.ThrowsAsync<NotFoundException>(() => _service.EliminarAsync(8));
    }
}
