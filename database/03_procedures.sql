/* =====================================================================
   PowerMasDb - 03. Stored procedures
   Todas las operaciones del CRUD pasan por aquí (la API usa Dapper).
   CREATE OR ALTER permite volver a ejecutar el script sin errores.
   ===================================================================== */

USE PowerMasDb;
GO

/* ------------------------- DocumentoIdentidad ------------------------- */

CREATE OR ALTER PROCEDURE dbo.usp_DocumentoIdentidad_ListarActivos
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, Nombre, Abreviatura, Pais, Longitud, SoloNumeros, Activo
    FROM dbo.DocumentoIdentidad
    WHERE Activo = 1
    ORDER BY Pais, Nombre;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_DocumentoIdentidad_ObtenerPorId
    @Id INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, Nombre, Abreviatura, Pais, Longitud, SoloNumeros, Activo
    FROM dbo.DocumentoIdentidad
    WHERE Id = @Id;
END
GO

/* ----------------------------- Beneficiario ---------------------------- */

CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_Listar
AS
BEGIN
    SET NOCOUNT ON;

    SELECT b.Id, b.Nombres, b.Apellidos, b.DocumentoIdentidadId, b.NumeroDocumento,
           b.FechaNacimiento, b.Sexo,
           d.Nombre      AS DocumentoNombre,
           d.Abreviatura AS DocumentoAbreviatura,
           d.Pais        AS DocumentoPais,
           d.Longitud    AS DocumentoLongitud,
           d.SoloNumeros AS DocumentoSoloNumeros,
           d.Activo      AS DocumentoActivo
    FROM dbo.Beneficiario b
    INNER JOIN dbo.DocumentoIdentidad d ON d.Id = b.DocumentoIdentidadId
    ORDER BY b.Apellidos, b.Nombres;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_ObtenerPorId
    @Id INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT b.Id, b.Nombres, b.Apellidos, b.DocumentoIdentidadId, b.NumeroDocumento,
           b.FechaNacimiento, b.Sexo,
           d.Nombre      AS DocumentoNombre,
           d.Abreviatura AS DocumentoAbreviatura,
           d.Pais        AS DocumentoPais,
           d.Longitud    AS DocumentoLongitud,
           d.SoloNumeros AS DocumentoSoloNumeros,
           d.Activo      AS DocumentoActivo
    FROM dbo.Beneficiario b
    INNER JOIN dbo.DocumentoIdentidad d ON d.Id = b.DocumentoIdentidadId
    WHERE b.Id = @Id;
END
GO

-- Devuelve 1 si ya existe otro beneficiario con el mismo tipo y número.
-- @ExcluirId sirve al editar: el propio registro no cuenta como duplicado.
CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_ExisteDocumento
    @DocumentoIdentidadId INT,
    @NumeroDocumento      VARCHAR(20),
    @ExcluirId            INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CAST(CASE WHEN EXISTS (
        SELECT 1
        FROM dbo.Beneficiario
        WHERE DocumentoIdentidadId = @DocumentoIdentidadId
          AND NumeroDocumento = @NumeroDocumento
          AND (@ExcluirId IS NULL OR Id <> @ExcluirId)
    ) THEN 1 ELSE 0 END AS BIT) AS Existe;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_Insertar
    @Nombres              VARCHAR(100),
    @Apellidos            VARCHAR(100),
    @DocumentoIdentidadId INT,
    @NumeroDocumento      VARCHAR(20),
    @FechaNacimiento      DATE,
    @Sexo                 CHAR(1)
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO dbo.Beneficiario (Nombres, Apellidos, DocumentoIdentidadId, NumeroDocumento, FechaNacimiento, Sexo)
    VALUES (@Nombres, @Apellidos, @DocumentoIdentidadId, @NumeroDocumento, @FechaNacimiento, @Sexo);

    SELECT CAST(SCOPE_IDENTITY() AS INT) AS Id;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_Actualizar
    @Id                   INT,
    @Nombres              VARCHAR(100),
    @Apellidos            VARCHAR(100),
    @DocumentoIdentidadId INT,
    @NumeroDocumento      VARCHAR(20),
    @FechaNacimiento      DATE,
    @Sexo                 CHAR(1)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Beneficiario
    SET Nombres              = @Nombres,
        Apellidos            = @Apellidos,
        DocumentoIdentidadId = @DocumentoIdentidadId,
        NumeroDocumento      = @NumeroDocumento,
        FechaNacimiento      = @FechaNacimiento,
        Sexo                 = @Sexo
    WHERE Id = @Id;

    SELECT @@ROWCOUNT AS FilasAfectadas;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_Beneficiario_Eliminar
    @Id INT
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM dbo.Beneficiario WHERE Id = @Id;

    SELECT @@ROWCOUNT AS FilasAfectadas;
END
GO
