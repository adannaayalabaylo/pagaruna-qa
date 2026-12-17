@echo off
setlocal
cd /d "%~dp0"
title PagaRuna
set PAGARUNA_AMBIENTE=QA
where javac >nul 2>nul
if errorlevel 1 (
  echo No se encontro Java. PagaRuna necesita el JDK 11 o superior.
  pause
  exit /b 1
)
echo Preparando PagaRuna...
javac -encoding UTF-8 -d build api\*.java
if errorlevel 1 (
  echo No se pudo preparar el programa.
  pause
  exit /b 1
)
java -cp build Servidor .
pause
