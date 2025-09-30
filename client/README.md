# Ferretería POS API

API Node.js + Express + SQL Server para gestión de ferretería con registro de pagos POS.

## Requisitos
- Node.js 18+
- Acceso a SQL Server (RDS o local)

## Configuración rápida
1. Instalar dependencias:
```powershell
npm install
```
2. Variables de entorno: puedes usar `src/config.js` tal como está (lee `process.env` y tiene defaults) o crear `.env` basado en `.env.example`.
3. Crear esquema en SQL Server ejecutando `schema.sql`.
4. Datos base (opcional): ejecutar `seeds.sql`.
5. Levantar servidor:
```powershell
npm run dev
```

## Endpoints
- `GET /ping` prueba de conexión a DB
- `GET /db-info` diagnóstico de conexión
- CRUD básico:
  - `GET/POST /api/tipos`
  - `GET/POST /api/productos`
  - `GET/POST /api/tiendas`
  - `GET /api/inventario/:tiendaId`, `POST /api/inventario/ajuste`
  - `POST /api/ventas` (transaccional: venta, detalles, pagos POS, descuenta inventario) y `GET /api/ventas/:ventaId`

## Notas
- Para producción, crea un usuario de aplicación con permisos en la BD y configúralo en variables de entorno.
