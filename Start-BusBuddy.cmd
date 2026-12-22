@echo off
setlocal
cd /d "%~dp0"
set "BB_PORT=3010"
set "BB_ORIGIN=http://127.0.0.1:3010"
set "BB_DATA=D:/workspace/BusBuddy-gps-pilot"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is missing. Install Node.js 24 LTS or newer and try again.
  pause
  exit /b 1
)
if not exist "node_modules\express\package.json" (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
if not exist "dist-live\index.html" (
  call npm.cmd run build
  if errorlevel 1 goto failed
)
echo Keep this window open while using BusBuddy.
echo Checking BusBuddy at %BB_ORIGIN%/
node server/start.mjs --local-test --open
if not errorlevel 1 exit /b 0
:failed
echo BusBuddy could not start. Check the message above.
echo If port %BB_PORT% is already in use, check %BB_ORIGIN%/ first.
pause
exit /b 1
