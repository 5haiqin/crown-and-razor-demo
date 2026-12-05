@echo off
setlocal
title Crown and Razor - local server
cd /d "%~dp0"

rem Crown and Razor: start the local preview server on Windows.
rem The first run installs the dependencies, then the site opens on your
rem network so you can also test it on a phone connected to the same Wi-Fi.

where node >nul 2>nul
if errorlevel 1 goto :no_node
where npm >nul 2>nul
if errorlevel 1 goto :no_node

node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)||(a===20&&b>=19)?0:1)"
if errorlevel 1 goto :old_node

if not exist "node_modules\" (
  echo First run: installing dependencies, this takes a minute...
  call npm install
  if errorlevel 1 goto :install_failed
)

echo Starting Crown and Razor. Open the Local URL below on this computer,
echo or the Network URL on a phone connected to the same Wi-Fi. Press Ctrl+C to stop.
call npm run dev -- --host
pause
exit /b 0

:no_node
echo Node.js was not found. Install the LTS version from https://nodejs.org and run this file again.
pause
exit /b 1

:old_node
echo This project needs Node.js 20.19+ or 22.12+. Your version is:
node -v
echo Install the LTS version from https://nodejs.org and run this file again.
pause
exit /b 1

:install_failed
echo npm install failed. Check your internet connection and run this file again.
pause
exit /b 1
