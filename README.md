# Sistema de Gestión de Beneficiarios

CRUD de beneficiarios de un programa social multipaís. Cada beneficiario se identifica con un tipo de documento (DNI, Pasaporte, Cédula, etc.) y el número se valida según las reglas de ese tipo: longitud exacta y si acepta solo dígitos.

Caso técnico para Grupo PowerMas, Desarrollador(a) Full Stack Junior.

| Capa | Tecnología |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query, Zustand, Vitest |
| Backend | .NET 8 Web API, Dapper, xUnit, Moq |
| Base de datos | SQL Server (LocalDB, Express o Developer) con stored procedures |

## Estructura

```
├── database/
│   ├── 01_schema.sql        # Base de datos, tablas, PK, FK, UNIQUE y CHECK
│   ├── 02_seed.sql          # Tipos de documento de Perú, España y Colombia + beneficiarios de ejemplo
│   └── 03_procedures.sql    # Stored procedures de todas las operaciones
├── backend/
│   ├── PowerMas.Api/
│   │   ├── Controllers/     # Endpoints REST, sin lógica
│   │   ├── Services/        # Reglas de negocio (validación, duplicados)
│   │   ├── Validation/      # BeneficiarioValidator: reglas puras, sin BD
│   │   ├── Repositories/    # Dapper llamando a los stored procedures
│   │   ├── Middleware/      # Excepciones → respuestas HTTP (400/404/409/500)
│   │   ├── Models/ DTOs/ Exceptions/ Data/
│   │   └── Program.cs       # Inyección de dependencias, CORS, Swagger
│   └── PowerMas.Api.Tests/  # Pruebas del validador y del servicio
└── frontend/
    └── src/
        ├── api/             # Cliente HTTP (fetch) y llamadas a la API
        ├── components/ui/   # Componentes reutilizables: Button, Field, Dialog, Toast
        ├── features/beneficiarios/
        │   ├── components/  # Formulario, tabla, campo de documento, confirmación
        │   ├── hooks.ts     # TanStack Query: consultas y mutaciones
        │   ├── store.ts     # Zustand: estado de la interfaz
        │   └── validacion.ts# Reglas del formulario (espejo del backend) + pruebas
        ├── lib/             # Utilidades de fechas
        └── types/
```

## Requisitos

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20 o superior](https://nodejs.org/)
- SQL Server 2019 o superior. Sirve LocalDB, Express o Developer.
- [sqlcmd](https://learn.microsoft.com/sql/tools/sqlcmd/go-sqlcmd-utility) o SQL Server Management Studio para ejecutar los scripts.

En Windows se puede instalar todo con winget:

```powershell
winget install Microsoft.DotNet.SDK.8
winget install OpenJS.NodeJS.LTS
winget install Microsoft.SQLServer.2022.Express
winget install Microsoft.Sqlcmd
```

## 1. Crear la base de datos

Los scripts son idempotentes: se pueden ejecutar varias veces sin errores. La forma más simple es el script de PowerShell, que ejecuta los tres en orden:

```powershell
.\database\crear-base-de-datos.ps1
```

Por defecto usa LocalDB. Para otra instancia, por ejemplo SQL Server Express:

```powershell
.\database\crear-base-de-datos.ps1 -Servidor ".\SQLEXPRESS"
```

Para borrar la base y crearla de nuevo desde cero, agrega `-Recrear`.

Si PowerShell bloquea el script, ejecútalo con `powershell -ExecutionPolicy Bypass -File .\database\crear-base-de-datos.ps1`.

También se pueden ejecutar a mano, en este orden: `01_schema.sql`, `02_seed.sql`, `03_procedures.sql`. Con SSMS basta abrirlos y ejecutarlos. Con sqlcmd:

```powershell
sqlcmd -S ".\SQLEXPRESS" -E -i database\01_schema.sql
sqlcmd -S ".\SQLEXPRESS" -E -i database\02_seed.sql
sqlcmd -S ".\SQLEXPRESS" -E -i database\03_procedures.sql
```

> El sqlcmd nuevo (go-sqlcmd) no reconoce el nombre `(localdb)\MSSQLLocalDB`. Para LocalDB usa el script de PowerShell, que resuelve la conexión automáticamente.
>
> Los scripts están en UTF-8. Si usas el `sqlcmd` antiguo (ODBC), agrega `-f 65001` para que las tildes se guarden bien.

## 2. Ejecutar el backend

Si no usas LocalDB, edita la cadena de conexión `PowerMasDb` en `backend/PowerMas.Api/appsettings.json`. Ejemplo para Express:

```json
"PowerMasDb": "Server=.\\SQLEXPRESS;Database=PowerMasDb;Trusted_Connection=True;TrustServerCertificate=True"
```

Luego:

```powershell
cd backend
dotnet run --project PowerMas.Api
```

La API queda en `http://localhost:5000`. La documentación interactiva está en `http://localhost:5000/swagger` y solo se publica en el entorno de desarrollo.

## 3. Ejecutar el frontend

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Abrir `http://localhost:5173`. La URL de la API se configura en `frontend/.env` con `VITE_API_URL`.

## Pruebas

```powershell
cd backend
dotnet test
```

```powershell
cd frontend
npm test
```

El backend tiene 25 pruebas del validador y del servicio. El frontend tiene 19 pruebas de las reglas y utilidades del formulario.

## API

| Método | Ruta | Respuestas |
|---|---|---|
| GET | `/api/documentos-identidad` | 200 con los tipos de documento **activos** |
| GET | `/api/beneficiarios` | 200 |
| GET | `/api/beneficiarios/{id}` | 200, 404 |
| POST | `/api/beneficiarios` | 201, 400, 409 |
| PUT | `/api/beneficiarios/{id}` | 200, 400, 404, 409 |
| DELETE | `/api/beneficiarios/{id}` | 204, 404 |

Los errores siguen el formato estándar ProblemDetails. Un 400 incluye los errores por campo:

```json
{
  "title": "Datos inválidos",
  "status": 400,
  "detail": "Uno o más campos no son válidos.",
  "errors": { "numeroDocumento": ["El DNI debe tener 8 dígitos."] }
}
```

Ejemplo de cuerpo para crear o editar:

```json
{
  "nombres": "María Elena",
  "apellidos": "Quispe Huamán",
  "documentoIdentidadId": 1,
  "numeroDocumento": "45879632",
  "fechaNacimiento": "1990-05-14",
  "sexo": "F"
}
```

## Reglas de validación

Se aplican en el frontend para dar respuesta inmediata y se vuelven a aplicar en el backend, que es la fuente de verdad.

| Regla | Frontend | Backend | Base de datos |
|---|---|---|---|
| Nombres, apellidos, tipo de documento, número, fecha y sexo obligatorios | Sí | Sí | NOT NULL y CHECK de texto no vacío |
| Número con la longitud exacta del tipo de documento | Sí | Sí | |
| Solo dígitos si `SoloNumeros = 1`; letras y dígitos si no | Sí | Sí | |
| Fecha de nacimiento no futura | Sí | Sí | CHECK |
| Tipo de documento existente y activo | solo lista activos | Sí | FK |
| Documento no duplicado (mismo tipo y número) | muestra el 409 | Sí, 409 | UNIQUE |
| Sexo M o F | Sí | Sí | CHECK |

El formulario solo deja escribir caracteres válidos para el tipo elegido y muestra el formato esperado, por ejemplo "DNI de Perú: 8 dígitos", con un indicador de cuántos caracteres faltan.

## Decisiones técnicas

- **Validación en dos capas con las mismas reglas.** `BeneficiarioValidator.cs` y `validacion.ts` son funciones puras con los mismos mensajes. Así se prueban sin base de datos y un cambio de regla se ubica rápido en ambos lados.
- **Duplicados en el servicio y en la base de datos.** El servicio consulta `usp_Beneficiario_ExisteDocumento` para responder 409 con un mensaje claro. Si dos personas guardan el mismo documento a la vez, el `UNIQUE` de la tabla lo impide y el repositorio traduce ese error de SQL Server a 409.
- **La base de datos también protege los datos.** Aunque alguien escriba directo en las tablas, los CHECK impiden textos vacíos, fechas futuras y un sexo distinto de `M` o `F`.
- **Seguridad.** Todas las consultas usan stored procedures con parámetros, así no hay inyección SQL. Los errores 500 no muestran detalles internos, CORS solo acepta el origen del frontend y Swagger solo se publica en desarrollo.
- **Al editar, el propio registro no cuenta como duplicado.** El stored procedure recibe `@ExcluirId`.
- **Tipos de documento desactivados.** El formulario solo ofrece tipos activos al registrar. Si un beneficiario ya tenía un tipo que luego se desactivó, al editarlo se puede conservar ese tipo, pero no elegir otro inactivo.
- **Normalización.** El número de documento se guarda sin espacios y en mayúsculas, y la base de datos usa una collation que no distingue mayúsculas. Así `12345678z` y `12345678Z` se tratan como el mismo documento.
- **Errores en un solo lugar.** Los servicios lanzan excepciones de dominio y un middleware las convierte en ProblemDetails. Los controladores no tienen `try/catch`.
- **TanStack Query para datos del servidor, Zustand para la interfaz.** Query maneja caché, carga y refresco tras crear, editar o eliminar. Zustand guarda qué panel está abierto, qué se busca y qué registro se va a eliminar.
- **`<dialog>` nativo** para el panel del formulario y la confirmación: trae foco atrapado, cierre con Escape y accesibilidad sin librerías extra.

## Problemas frecuentes

**LocalDB o SQL Server no inician en Windows 11 y el log dice "misaligned log IOs".** Pasa con algunos discos NVMe que reportan sectores mayores a 4 KB. La solución oficial de Microsoft es esta clave de registro, ejecutada en PowerShell como administrador y seguida de un reinicio:

```powershell
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\stornvme\Parameters\Device" -Name "ForcedPhysicalSectorSizeInBytes" -PropertyType MultiString -Value "* 4095" -Force
```

Referencia: [Microsoft Learn, errores de tamaño de sector de disco en Windows 11](https://learn.microsoft.com/troubleshoot/sql/database-engine/database-file-operations/troubleshoot-os-4kb-disk-sector-size).

**El frontend muestra "No se pudo conectar con el servidor".** La API no está en ejecución o `VITE_API_URL` apunta a otra dirección.
