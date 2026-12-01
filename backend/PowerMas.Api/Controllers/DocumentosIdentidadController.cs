using Microsoft.AspNetCore.Mvc;
using PowerMas.Api.Models;
using PowerMas.Api.Services;

namespace PowerMas.Api.Controllers;

[ApiController]
[Route("api/documentos-identidad")]
[Produces("application/json")]
public class DocumentosIdentidadController(IDocumentoIdentidadService service) : ControllerBase
{
    /// <summary>Lista los tipos de documento activos (para el select del formulario).</summary>
    [HttpGet]
    [ProducesResponseType<IEnumerable<DocumentoIdentidad>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> ListarActivos() => Ok(await service.ListarActivosAsync());
}
