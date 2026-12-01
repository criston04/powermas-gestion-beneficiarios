using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace PowerMas.Api.Middleware;

/// <summary>Errores que genera ASP.NET antes de llegar al controlador, en español y como ProblemDetails.</summary>
public static class RespuestasDeError
{
    /// <summary>JSON mal formado (ej. fecha inválida): 400 con un mensaje legible por campo.</summary>
    public static IActionResult ModeloInvalido(ActionContext context)
    {
        var errores = context.ModelState
            // "request" o "" representan el body completo, no un campo
            .Where(e => e.Value?.Errors.Count > 0 && e.Key is not ("request" or ""))
            .ToDictionary(
                e => e.Key.TrimStart('$', '.'),
                _ => new[] { "El valor enviado no tiene un formato válido." });

        var problema = new ValidationProblemDetails(errores)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "Datos inválidos",
            Detail = errores.Count == 0
                ? "El cuerpo de la solicitud es obligatorio y debe ser un JSON válido."
                : "La solicitud tiene un formato incorrecto."
        };
        return new BadRequestObjectResult(problema) { ContentTypes = { "application/problem+json" } };
    }

    /// <summary>Respuestas sin cuerpo, como el 404 de una ruta inexistente.</summary>
    public static void Personalizar(ProblemDetailsContext context)
    {
        var problema = context.ProblemDetails;
        if (problema.Status != StatusCodes.Status404NotFound || problema.Detail is not null) return;

        problema.Title = "No encontrado";
        problema.Detail = "La ruta solicitada no existe.";
    }
}
