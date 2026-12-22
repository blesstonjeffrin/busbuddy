@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 LTS or newer first.
  pause
  exit /b 1
)
if not exist "dist-live\index.html" (
  call npm.cmd run build
  if errorlevel 1 goto failed
)
node server/portal-test.mjs
if not errorlevel 1 exit /b 0
:failed
echo Could not start the temporary test. Check the message above.
pause
exit /b 1
