namespace PowerMas.Api.Exceptions;

public class ValidationException(IDictionary<string, string[]> errores)
    : Exception("Uno o más campos no son válidos.")
{
    public IDictionary<string, string[]> Errores { get; } = errores;
}
