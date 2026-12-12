@echo off
rem Alertas Temáticas - actualizar.  (c) 2026 Cb21.IA
rem Doble clic: busca el .zip de la actualizacion en Descargas o en el Escritorio.
rem Tambien puedes arrastrar el .zip encima de este archivo.
title Alertas Temáticas - actualizar
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0herramientas\actualizar.ps1" -Zip "%~1" & exit /b
