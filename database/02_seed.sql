/* =====================================================================
   PowerMasDb - 02. Datos de ejemplo
   Tipos de documento de 3 países (uno inactivo para probar el filtro)
   y algunos beneficiarios. Solo inserta si las tablas están vacías.
   ===================================================================== */

USE PowerMasDb;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.DocumentoIdentidad)
BEGIN
    INSERT INTO dbo.DocumentoIdentidad (Nombre, Abreviatura, Pais, Longitud, SoloNumeros, Activo)
    VALUES
        (N'Documento Nacional de Identidad',    N'DNI', N'Perú',     8,  1, 1),
        (N'Carné de Extranjería',               N'CE',  N'Perú',     9,  1, 1),
        (N'Pasaporte',                          N'PAS', N'Perú',     9,  0, 1),
        (N'Documento Nacional de Identidad',    N'DNI', N'España',   9,  0, 1),
        (N'Número de Identidad de Extranjero',  N'NIE', N'España',   9,  0, 1),
        (N'Cédula de Ciudadanía',               N'CC',  N'Colombia', 10, 1, 1),
        (N'Libreta Electoral',                  N'LE',  N'Perú',     8,  1, 0); -- inactivo
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Beneficiario)
BEGIN
    INSERT INTO dbo.Beneficiario (Nombres, Apellidos, DocumentoIdentidadId, NumeroDocumento, FechaNacimiento, Sexo)
    SELECT N'María Elena', N'Quispe Huamán', Id, '45879632', '1990-05-14', 'F'
    FROM dbo.DocumentoIdentidad WHERE Abreviatura = 'DNI' AND Pais = N'Perú'
    UNION ALL
    SELECT N'Carlos Andrés', N'Gómez Restrepo', Id, '1020304050', '1985-11-02', 'M'
    FROM dbo.DocumentoIdentidad WHERE Abreviatura = 'CC' AND Pais = N'Colombia'
    UNION ALL
    SELECT N'Lucía', N'Fernández Ruiz', Id, '12345678Z', '2001-03-28', 'F'
    FROM dbo.DocumentoIdentidad WHERE Abreviatura = 'DNI' AND Pais = N'España';
END
GO
