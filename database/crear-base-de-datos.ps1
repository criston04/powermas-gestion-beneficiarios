<#
.SYNOPSIS
    Crea la base de datos PowerMasDb ejecutando los tres scripts en orden.

.EXAMPLE
    .\database\crear-base-de-datos.ps1
    Usa LocalDB (instancia MSSQLLocalDB).

.EXAMPLE
    .\database\crear-base-de-datos.ps1 -Servidor ".\SQLEXPRESS"
    Usa SQL Server Express u otra instancia.

.EXAMPLE
    .\database\crear-base-de-datos.ps1 -Recrear
    Borra la base de datos y la vuelve a crear desde cero (se pierden los datos).
#>
param(
    [string]$Servidor = "(localdb)\MSSQLLocalDB",
    [switch]$Recrear
)

$ErrorActionPreference = "Stop"
$carpeta = $PSScriptRoot
$scripts = @("01_schema.sql", "02_seed.sql", "03_procedures.sql")

if (-not (Get-Command sqlcmd -ErrorAction SilentlyContinue)) {
    throw "No se encontró sqlcmd. Instálelo con: winget install Microsoft.Sqlcmd"
}

# go-sqlcmd no resuelve el alias "(localdb)\...": se conecta por el named pipe de la instancia
if ($Servidor -match '^\(localdb\)\\(.+)$') {
    $instancia = $Matches[1]
    SqlLocalDB start $instancia | Out-Null
    $pipe = (SqlLocalDB info $instancia | Select-String -Pattern 'np:\S+').Matches.Value
    if (-not $pipe) { throw "No se pudo obtener el named pipe de la instancia LocalDB '$instancia'." }
    $Servidor = $pipe
}

if ($Recrear) {
    Write-Host "Borrando PowerMasDb..."
    $borrar = "IF DB_ID('PowerMasDb') IS NOT NULL BEGIN ALTER DATABASE PowerMasDb SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE PowerMasDb; END"
    sqlcmd -S $Servidor -E -b -Q $borrar
    if ($LASTEXITCODE -ne 0) { throw "No se pudo borrar la base de datos." }
}

foreach ($script in $scripts) {
    Write-Host "Ejecutando $script..."
    $salida = sqlcmd -S $Servidor -E -b -i (Join-Path $carpeta $script) 2>&1
    if ($LASTEXITCODE -ne 0) {
        # Se muestra el mensaje de SQL Server para saber qué falló
        $salida | ForEach-Object { Write-Host $_ -ForegroundColor Red }
        throw "Falló $script (código $LASTEXITCODE)."
    }
}

Write-Host "Base de datos PowerMasDb lista." -ForegroundColor Green
