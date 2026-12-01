/* =====================================================================
   PowerMasDb - 01. Base de datos y tablas
   Sistema de Gestión de Beneficiarios
   Script idempotente: puede ejecutarse varias veces.
   ===================================================================== */

IF DB_ID(N'PowerMasDb') IS NULL
BEGIN
    -- Collation en español: comparaciones sin distinguir mayúsculas
    CREATE DATABASE PowerMasDb COLLATE Modern_Spanish_CI_AS;
END
GO

USE PowerMasDb;
GO

/* ------------------------- DocumentoIdentidad ------------------------- */
IF OBJECT_ID(N'dbo.DocumentoIdentidad', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.DocumentoIdentidad
    (
        Id          INT IDENTITY(1,1) NOT NULL,
        Nombre      VARCHAR(50)       NOT NULL,
        Abreviatura VARCHAR(10)       NOT NULL,
        Pais        VARCHAR(50)       NOT NULL,
        Longitud    INT               NOT NULL,
        SoloNumeros BIT               NOT NULL CONSTRAINT DF_DocumentoIdentidad_SoloNumeros DEFAULT (0),
        Activo      BIT               NOT NULL CONSTRAINT DF_DocumentoIdentidad_Activo DEFAULT (1),

        CONSTRAINT PK_DocumentoIdentidad PRIMARY KEY (Id),
        CONSTRAINT UQ_DocumentoIdentidad_Abreviatura_Pais UNIQUE (Abreviatura, Pais),
        -- NumeroDocumento es VARCHAR(20), así que la longitud debe caber ahí
        CONSTRAINT CK_DocumentoIdentidad_Longitud CHECK (Longitud BETWEEN 1 AND 20),
        CONSTRAINT CK_DocumentoIdentidad_Textos CHECK (LEN(Nombre) > 0 AND LEN(Abreviatura) > 0 AND LEN(Pais) > 0)
    );
END
GO

/* ----------------------------- Beneficiario ---------------------------- */
IF OBJECT_ID(N'dbo.Beneficiario', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Beneficiario
    (
        Id                   INT IDENTITY(1,1) NOT NULL,
        Nombres              VARCHAR(100)      NOT NULL,
        Apellidos            VARCHAR(100)      NOT NULL,
        DocumentoIdentidadId INT               NOT NULL,
        NumeroDocumento      VARCHAR(20)       NOT NULL,
        FechaNacimiento      DATE              NOT NULL,
        Sexo                 CHAR(1)           NOT NULL,

        CONSTRAINT PK_Beneficiario PRIMARY KEY (Id),
        CONSTRAINT FK_Beneficiario_DocumentoIdentidad
            FOREIGN KEY (DocumentoIdentidadId) REFERENCES dbo.DocumentoIdentidad (Id),
        -- Regla del negocio: no se puede registrar dos veces el mismo documento.
        -- Además sirve como índice de la FK, porque empieza por DocumentoIdentidadId.
        CONSTRAINT UQ_Beneficiario_Documento UNIQUE (DocumentoIdentidadId, NumeroDocumento),
        -- La collation de la BD no distingue mayúsculas: se compara en binario para aceptar solo 'M' y 'F'
        CONSTRAINT CK_Beneficiario_Sexo CHECK (Sexo COLLATE Latin1_General_BIN IN ('M', 'F')),
        -- LEN ignora los espacios finales: un texto solo con espacios cuenta como vacío
        CONSTRAINT CK_Beneficiario_Nombres CHECK (LEN(Nombres) > 0),
        CONSTRAINT CK_Beneficiario_Apellidos CHECK (LEN(Apellidos) > 0),
        CONSTRAINT CK_Beneficiario_NumeroDocumento CHECK (LEN(NumeroDocumento) > 0),
        CONSTRAINT CK_Beneficiario_FechaNacimiento CHECK (FechaNacimiento <= CAST(GETDATE() AS DATE))
    );
END
GO
