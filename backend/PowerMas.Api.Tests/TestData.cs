using PowerMas.Api.DTOs;
using PowerMas.Api.Models;

namespace PowerMas.Api.Tests;

internal static class TestData
{
    public static DocumentoIdentidad DniPeru() => new()
    {
        Id = 1, Nombre = "Documento Nacional de Identidad", Abreviatura = "DNI",
        Pais = "Perú", Longitud = 8, SoloNumeros = true, Activo = true
    };

    public static DocumentoIdentidad DniEspana() => new()
    {
        Id = 4, Nombre = "Documento Nacional de Identidad", Abreviatura = "DNI",
        Pais = "España", Longitud = 9, SoloNumeros = false, Activo = true
    };

    public static BeneficiarioRequest RequestValido(int documentoId = 1, string numero = "45879632") => new()
    {
        Nombres = "María Elena",
        Apellidos = "Quispe Huamán",
        DocumentoIdentidadId = documentoId,
        NumeroDocumento = numero,
        FechaNacimiento = new DateTime(1990, 5, 14),
        Sexo = "F"
    };
}
