using PowerMas.Api.Validation;

namespace PowerMas.Api.Tests.Validation;

public class BeneficiarioValidatorTests
{
    private static readonly DateTime Hoy = new(2026, 12, 1);

    [Fact]
    public void RequestValido_NoDevuelveErrores()
    {
        var errores = BeneficiarioValidator.Validar(TestData.RequestValido(), TestData.DniPeru(), Hoy);

        Assert.Empty(errores);
    }

    [Fact]
    public void NumeroConLongitudIncorrecta_DevuelveErrorConFormatoEsperado()
    {
        var request = TestData.RequestValido(numero: "1234567");

        var errores = BeneficiarioValidator.Validar(request, TestData.DniPeru(), Hoy);

        Assert.Contains("8 dígitos", errores["numeroDocumento"][0]);
    }

    [Fact]
    public void NumeroConLetrasCuandoSoloNumeros_DevuelveError()
    {
        var request = TestData.RequestValido(numero: "4587963A");

        var errores = BeneficiarioValidator.Validar(request, TestData.DniPeru(), Hoy);

        Assert.True(errores.ContainsKey("numeroDocumento"));
    }

    [Fact]
    public void NumeroAlfanumericoCuandoNoSoloNumeros_EsValido()
    {
        var request = TestData.RequestValido(documentoId: 4, numero: "12345678Z");

        var errores = BeneficiarioValidator.Validar(request, TestData.DniEspana(), Hoy);

        Assert.Empty(errores);
    }

    [Fact]
    public void NumeroConSimbolosCuandoNoSoloNumeros_DevuelveError()
    {
        var request = TestData.RequestValido(documentoId: 4, numero: "1234-678Z");

        var errores = BeneficiarioValidator.Validar(request, TestData.DniEspana(), Hoy);

        Assert.True(errores.ContainsKey("numeroDocumento"));
    }

    [Fact]
    public void FechaNacimientoFutura_DevuelveError()
    {
        var request = TestData.RequestValido();
        request.FechaNacimiento = Hoy.AddDays(1);

        var errores = BeneficiarioValidator.Validar(request, TestData.DniPeru(), Hoy);

        Assert.Equal("La fecha de nacimiento no puede ser futura.", errores["fechaNacimiento"][0]);
    }

    [Fact]
    public void FechaNacimientoHoy_EsValida()
    {
        var request = TestData.RequestValido();
        request.FechaNacimiento = Hoy;

        var errores = BeneficiarioValidator.Validar(request, TestData.DniPeru(), Hoy);

        Assert.Empty(errores);
    }

    [Fact]
    public void CamposObligatoriosVacios_DevuelveUnErrorPorCampo()
    {
        var request = new DTOs.BeneficiarioRequest { Nombres = "  ", Apellidos = null, Sexo = "" };

        var errores = BeneficiarioValidator.Validar(request, documento: null, Hoy);

        Assert.Equal(
            new[] { "apellidos", "documentoIdentidadId", "fechaNacimiento", "nombres", "numeroDocumento", "sexo" },
            errores.Keys.OrderBy(k => k));
    }

    [Fact]
    public void SexoFueraDeMoF_DevuelveError()
    {
        var request = TestData.RequestValido();
        request.Sexo = "X";

        var errores = BeneficiarioValidator.Validar(request, TestData.DniPeru(), Hoy);

        Assert.True(errores.ContainsKey("sexo"));
    }

    [Fact]
    public void DocumentoInactivo_DevuelveError()
    {
        var documento = TestData.DniPeru();
        documento.Activo = false;

        var errores = BeneficiarioValidator.Validar(TestData.RequestValido(), documento, Hoy);

        Assert.True(errores.ContainsKey("documentoIdentidadId"));
    }

    [Fact]
    public void DocumentoInactivoQueYaTeniaElBeneficiario_EsValidoAlEditar()
    {
        var documento = TestData.DniPeru();
        documento.Activo = false;

        var errores = BeneficiarioValidator.Validar(TestData.RequestValido(), documento, Hoy, documentoActualId: documento.Id);

        Assert.Empty(errores);
    }

    [Fact]
    public void TipoDocumentoInexistente_DevuelveError()
    {
        var errores = BeneficiarioValidator.Validar(TestData.RequestValido(documentoId: 99), documento: null, Hoy);

        Assert.True(errores.ContainsKey("documentoIdentidadId"));
    }

    [Fact]
    public void NombresMayorA100Caracteres_DevuelveError()
    {
        var request = TestData.RequestValido();
        request.Nombres = new string('a', 101);

        var errores = BeneficiarioValidator.Validar(request, TestData.DniPeru(), Hoy);

        Assert.True(errores.ContainsKey("nombres"));
    }

    [Theory]
    [InlineData(8, true, "8 dígitos")]
    [InlineData(9, false, "9 caracteres alfanuméricos")]
    public void DescribirFormato_IndicaLoQueSeEspera(int longitud, bool soloNumeros, string esperado)
    {
        var documento = TestData.DniPeru();
        documento.Longitud = longitud;
        documento.SoloNumeros = soloNumeros;

        Assert.Equal(esperado, BeneficiarioValidator.DescribirFormato(documento));
    }
}
