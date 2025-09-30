# Guía para Realizar Registros en la Base de Datos

El backend está funcionando correctamente en: **http://localhost:4000**

## 1. Registrar una Tienda
**Endpoint:** `POST http://localhost:4000/api/tiendas`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "Nombre": "Ferretería Central",
  "Direccion": "Zona 1, Ciudad de Guatemala",
  "Activo": 1
}
```

**Respuesta esperada:**
```json
{
  "ok": true
}
```

## 2. Registrar un Producto
**Endpoint:** `POST http://localhost:4000/api/productos`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "SKU": "MART001",
  "Nombre": "Martillo de Carpintero",
  "TipoID": null,
  "PrecioBase": 85.50,
  "Activo": 1
}
```

**Respuesta esperada:**
```json
{
  "ok": true
}
```

## 3. Verificar los registros creados

### Consultar todas las tiendas:
**GET** `http://localhost:4000/api/tiendas`

### Consultar todos los productos:
**GET** `http://localhost:4000/api/productos`

## 4. Usando PowerShell (alternativa)

Para crear una tienda:
```powershell
$headers = @{'Content-Type'='application/json'}
$body = '{"Nombre":"Ferretería Central","Direccion":"Zona 1, Ciudad de Guatemala","Activo":1}'
Invoke-RestMethod -Uri "http://localhost:4000/api/tiendas" -Method POST -Headers $headers -Body $body
```

Para crear un producto:
```powershell
$headers = @{'Content-Type'='application/json'}
$body = '{"SKU":"MART001","Nombre":"Martillo de Carpintero","PrecioBase":85.50,"Activo":1}'
Invoke-RestMethod -Uri "http://localhost:4000/api/productos" -Method POST -Headers $headers -Body $body
```

## 5. Usando curl

Para crear una tienda:
```bash
curl -X POST "http://localhost:4000/api/tiendas" \
  -H "Content-Type: application/json" \
  -d '{"Nombre":"Ferretería Central","Direccion":"Zona 1, Ciudad de Guatemala","Activo":1}'
```

Para crear un producto:
```bash
curl -X POST "http://localhost:4000/api/productos" \
  -H "Content-Type: application/json" \
  -d '{"SKU":"MART001","Nombre":"Martillo de Carpintero","PrecioBase":85.50,"Activo":1}'
```

## Campos requeridos por tabla:

### Tiendas:
- `Nombre` (requerido)
- `Direccion` (opcional)
- `Activo` (opcional, default: 1)

### Productos:
- `SKU` (requerido, único)
- `Nombre` (requerido)
- `TipoID` (opcional, debe existir en TiposHerramienta)
- `PrecioBase` (opcional, default: 0)
- `Activo` (opcional, default: 1)

### Tipos de Herramienta:
- `Nombre` (requerido, único)
- `Activo` (opcional, default: 1)

## Herramientas recomendadas:
1. **Postman** - Para probar APIs de manera visual
2. **Thunder Client** (extensión de VS Code)
3. **Insomnia** - Cliente REST alternativo
4. **PowerShell** con `Invoke-RestMethod`