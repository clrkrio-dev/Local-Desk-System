@echo off
setlocal
set "ROOT=%~dp0"

echo Starting Local Desk...
echo.

if not exist "%ROOT%backend\venv\Scripts\python.exe" (
  echo Missing backend virtual environment: backend\venv
  echo Create it, then run: pip install -r backend\requirements.txt
  pause
  exit /b 1
)
if not exist "%ROOT%frontend\node_modules" (
  echo Missing frontend packages: frontend\node_modules
  echo Run: npm install  ^(in the frontend folder^)
  pause
  exit /b 1
)

start "Local Desk - Backend" /D "%ROOT%backend" "%ROOT%backend\venv\Scripts\python.exe" main.py
start "Local Desk - Frontend" /D "%ROOT%frontend" npm.cmd run dev -- --host

echo Backend:  http://localhost:4000/api/health
echo Frontend: http://localhost:5173
echo.
echo Two windows opened. Close them to stop the servers.
