@echo off
cd /d "%~dp0"
if exist runtime\node.exe set "PATH=%CD%\runtime;%PATH%"
if not exist node_modules call npm ci
if not exist dist\devpath\browser\index.html call npm run build
echo Open http://127.0.0.1:4173/
node preview.mjs