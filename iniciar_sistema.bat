@echo off
echo ===============================================
echo    SISTEMA FERRETERIA - INICIO COMPLETO
echo ===============================================
echo.

echo [1/3] Iniciando Backend API (Puerto 4000)...
start "Backend API" cmd /k "cd /d d:\x\gcb\Ferreteria\client && npm start"

echo [2/3] Esperando 5 segundos para que inicie el backend...
timeout /t 5 /nobreak > nul

echo [3/3] Iniciando Frontend (Puerto 5173)...
start "Frontend" cmd /k "cd /d d:\x\gcb\Ferreteria\server\ferreteria-frontend && npm run dev"

echo.
echo ===============================================
echo    SISTEMA INICIADO EXITOSAMENTE
echo ===============================================
echo Backend: http://localhost:4000
echo Frontend: http://localhost:5173
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
pause > nul