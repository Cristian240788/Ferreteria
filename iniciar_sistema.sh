#!/bin/bash

echo "==============================================="
echo "    SISTEMA FERRETERIA - INICIO COMPLETO"
echo "==============================================="
echo

echo "[1/3] Iniciando Backend API (Puerto 4000)..."
cd "client" && npm start &
BACKEND_PID=$!

echo "[2/3] Esperando 5 segundos para que inicie el backend..."
sleep 5

echo "[3/3] Iniciando Frontend (Puerto 5173)..."
cd "../server/ferreteria-frontend" && npm run dev &
FRONTEND_PID=$!

echo
echo "==============================================="
echo "    SISTEMA INICIADO EXITOSAMENTE"
echo "==============================================="
echo "Backend: http://localhost:4000"
echo "Frontend: http://localhost:5173"
echo
echo "Para detener el sistema, presiona Ctrl+C"

# Función para limpiar procesos al salir
cleanup() {
    echo
    echo "Deteniendo servicios..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Capturar señal de interrupción
trap cleanup INT

# Mantener el script corriendo
wait