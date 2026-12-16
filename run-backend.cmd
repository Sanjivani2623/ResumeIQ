@echo off
rem Starts the ResumeIQ backend on http://localhost:8080 (no PowerShell needed).
rem   run-backend.cmd          start the backend
rem   run-backend.cmd test     run the backend tests (any Maven goal works)
setlocal
cd /d "%~dp0"

rem --- Java 17 ---
if not exist "%JAVA_HOME%\bin\java.exe" (
  set "JAVA_HOME="
  for /d %%D in ("C:\Program Files\Eclipse Adoptium\jdk-17*" "C:\Program Files\Java\jdk-17*") do set "JAVA_HOME=%%~fD"
)
if not defined JAVA_HOME (
  echo Java 17 not found. Install a JDK 17 or set JAVA_HOME, then run this again.
  exit /b 1
)
echo Java:  %JAVA_HOME%

rem --- Maven ---
set "MVN="
if exist "%CD%\.tools\apache-maven-3.9.9\bin\mvn.cmd" set "MVN=%CD%\.tools\apache-maven-3.9.9\bin\mvn.cmd"
if not defined MVN (
  where mvn >nul 2>&1 && set "MVN=mvn"
)
if not defined MVN (
  echo Maven not found. Unpack .tools\maven.zip so .tools\apache-maven-3.9.9\bin\mvn.cmd exists, or install Maven.
  exit /b 1
)
echo Maven: %MVN%

rem --- Database password ---
set "HAS_PW="
if exist ".env" findstr /r /c:"^DB_PASSWORD=." ".env" >nul 2>&1 && set "HAS_PW=1"
if defined DB_PASSWORD set "HAS_PW=1"
if not defined HAS_PW (
  echo DB_PASSWORD is not set. Copy .env.example to .env and put your MySQL password in it.
  exit /b 1
)

set "GOALS=%*"
if "%GOALS%"=="" set "GOALS=spring-boot:run"
echo Running: mvn %GOALS%
echo.
call "%MVN%" %GOALS%
exit /b %ERRORLEVEL%
