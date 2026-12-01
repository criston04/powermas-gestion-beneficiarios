using Microsoft.AspNetCore.Mvc;
using PowerMas.Api.DTOs;
using PowerMas.Api.Models;
using PowerMas.Api.Services;

namespace PowerMas.Api.Controllers;

[ApiController]
[Route("api/beneficiarios")]
[Produces("application/json")]
public class BeneficiariosController(IBeneficiarioService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IEnumerable<Beneficiario>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Listar() => Ok(await service.ListarAsync());

    [HttpGet("{id:int}")]
    [ProducesResponseType<Beneficiario>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerPorId(int id) => Ok(await service.ObtenerPorIdAsync(id));

    [HttpPost]
    [ProducesResponseType<Beneficiario>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Crear(BeneficiarioRequest request)
    {
        var creado = await service.CrearAsync(request);
        return CreatedAtAction(nameof(ObtenerPorId), new { id = creado.Id }, creado);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType<Beneficiario>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Actualizar(int id, BeneficiarioRequest request) =>
        Ok(await service.ActualizarAsync(id, request));

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Eliminar(int id)
    {
        await service.EliminarAsync(id);
        return NoContent();
    }
}
