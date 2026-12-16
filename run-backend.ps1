<#
.SYNOPSIS
  Starts the ResumeIQ Spring Boot backend on http://localhost:8080.

.DESCRIPTION
  Finds Java 17 and Maven (preferring the copy bundled in .tools), checks that the
  database password is configured, then runs `mvn spring-boot:run`.

.EXAMPLE
  .\run-backend.ps1            # start the backend
  .\run-backend.ps1 test       # run the backend tests instead (any Maven goal works)
#>
param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]] $MavenGoals
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

# --- Java 17 ----------------------------------------------------------------
function Test-JavaHome($path) {
    return $path -and (Test-Path (Join-Path $path 'bin\java.exe'))
}

if (-not (Test-JavaHome $env:JAVA_HOME)) {
    $candidate = Get-ChildItem 'C:\Program Files\Eclipse Adoptium', 'C:\Program Files\Java' -Directory -Filter 'jdk-17*' -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending | Select-Object -First 1
    if ($candidate -and (Test-JavaHome $candidate.FullName)) {
        $env:JAVA_HOME = $candidate.FullName
    } else {
        Write-Error "Java 17 not found. Install a JDK 17 or set JAVA_HOME to it, then run this script again."
    }
}
Write-Host "Java:  $env:JAVA_HOME"

# --- Maven ------------------------------------------------------------------
$bundled = Join-Path $PSScriptRoot '.tools\apache-maven-3.9.9\bin\mvn.cmd'
if (Test-Path $bundled) {
    $mvn = $bundled
} elseif (Get-Command mvn -ErrorAction SilentlyContinue) {
    $mvn = (Get-Command mvn).Source
} else {
    Write-Error "Maven not found. Unpack .tools\maven.zip into .tools\ (so .tools\apache-maven-3.9.9\bin\mvn.cmd exists) or install Maven."
}
Write-Host "Maven: $mvn"

# --- Database password --------------------------------------------------------
$hasEnvFile = (Test-Path '.env') -and (Select-String -Path '.env' -Pattern '^\s*DB_PASSWORD\s*=\s*\S' -Quiet)
if (-not $hasEnvFile -and -not $env:DB_PASSWORD) {
    Write-Error "DB_PASSWORD is not set. Copy .env.example to .env and put your MySQL password in it."
}

# --- Run ----------------------------------------------------------------------
if (-not $MavenGoals -or $MavenGoals.Count -eq 0) { $MavenGoals = @('spring-boot:run') }
Write-Host "Running: mvn $($MavenGoals -join ' ')`n"
& $mvn @MavenGoals
exit $LASTEXITCODE
