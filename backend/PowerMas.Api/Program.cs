using PowerMas.Api.Data;
using PowerMas.Api.Middleware;
using PowerMas.Api.Repositories;
using PowerMas.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<IDbConnectionFactory, SqlConnectionFactory>();
builder.Services.AddScoped<IDocumentoIdentidadRepository, DocumentoIdentidadRepository>();
builder.Services.AddScoped<IBeneficiarioRepository, BeneficiarioRepository>();
builder.Services.AddScoped<IDocumentoIdentidadService, DocumentoIdentidadService>();
builder.Services.AddScoped<IBeneficiarioService, BeneficiarioService>();

builder.Services.AddControllers()
    .ConfigureApiBehaviorOptions(o => o.InvalidModelStateResponseFactory = RespuestasDeError.ModeloInvalido);
builder.Services.AddProblemDetails(o => o.CustomizeProblemDetails = RespuestasDeError.Personalizar);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var origenes = builder.Configuration.GetSection("Cors:OrigenesPermitidos").Get<string[]>() ?? [];
builder.Services.AddCors(o =>
    o.AddPolicy("Frontend", policy => policy.WithOrigins(origenes).AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

// CORS primero: así incluso las respuestas de error llevan las cabeceras CORS
app.UseCors("Frontend");
app.UseMiddleware<ExceptionMiddleware>();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    // La documentación interactiva solo se expone en desarrollo
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    // En producción se obliga HTTPS
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.MapControllers();

app.Run();
