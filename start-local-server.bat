@echo off
title Mohammed Swara - Portfolio Local Server
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1" -Port 8080
pause
