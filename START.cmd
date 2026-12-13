@echo off
cd /d "%~dp0"
where npm.cmd >nul 2>&1 || (echo Install Node.js 24 LTS first. & pause & exit /b 1)
if not exist node_modules\.bin\vite.cmd (
  call npm.cmd install
  if errorlevel 1 (pause & exit /b 1)
)
call npm.cmd start -- --open
pause
