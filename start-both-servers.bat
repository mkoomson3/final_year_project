@echo off
echo Starting E-Commerce Application...
echo.

echo Starting Backend Server (Port 5000)...
start "Backend Server" cmd /k "node server.js"

timeout /t 3 /nobreak >nul

echo Starting Frontend (Port 3000)...
start "Frontend" cmd /k "npm start"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause >nul
