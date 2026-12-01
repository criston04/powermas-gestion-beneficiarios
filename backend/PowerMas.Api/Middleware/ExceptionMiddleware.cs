using Microsoft.AspNetCore.Mvc;
using PowerMas.Api.Exceptions;

namespace PowerMas.Api.Middleware;

/// <summary>
/// Punto único donde las excepciones se convierten en respuestas HTTP con formato
/// ProblemDetails (RFC 7807). Así los controladores no necesitan try/catch.
/// </summary>
public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            await ResponderAsync(context, ex);
        }
    }

    private async Task ResponderAsync(HttpContext context, Exception ex)
    {
        var problema = CrearProblema(ex);

        // Solo los 500 se registran: los demás son respuestas esperadas
        if (problema.Status == StatusCodes.Status500InternalServerError)
            logger.LogError(ex, "Error no controlado en {Metodo} {Ruta}", context.Request.Method, context.Request.Path);

        context.Response.StatusCode = problema.Status!.Value;
        await context.Response.WriteAsJsonAsync(problema, problema.GetType(), options: null, contentType: "application/problem+json");
    }

    private static ProblemDetails CrearProblema(Exception ex) => ex switch
    {
        ValidationException v => new ValidationProblemDetails(v.Errores)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "Datos inválidos",
            Detail = v.Message
        },
        NotFoundException => Problema(StatusCodes.Status404NotFound, "No encontrado", ex.Message),
        ConflictException => Problema(StatusCodes.Status409Conflict, "Conflicto", ex.Message),
        _ => Problema(StatusCodes.Status500InternalServerError, "Error interno",
            "Ocurrió un error inesperado. Intente nuevamente más tarde.")
    };

    private static ProblemDetails Problema(int status, string titulo, string detalle) =>
        new() { Status = status, Title = titulo, Detail = detalle };
}
