# Instrucciones de Ejecución - Frontend Ferretería

## Requisitos Previos
- Node.js (versión 16 o superior)
- NPM o Yarn
- Backend API corriendo en puerto 4000

## Instalación y Ejecución

### 1. Instalar dependencias
```bash
cd server/ferreteria-frontend
npm install
```

### 2. Configurar la API
Asegúrate de que el backend esté ejecutándose en `http://localhost:4000`

### 3. Ejecutar la aplicación
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## Funcionalidades de la Página de Tipos de Herramienta

### ✨ Características Mejoradas

1. **Diseño Responsivo**: Interfaz adaptable a diferentes tamaños de pantalla
2. **Búsqueda en Tiempo Real**: Filtrado por nombre y descripción
3. **Estadísticas**: Contadores de tipos totales, activos e inactivos
4. **Manejo de Errores**: Mensajes claros y manejo robusto de errores
5. **Estados de Carga**: Skeletons y indicadores de carga
6. **Notificaciones**: Toast notifications para acciones exitosas
7. **Validación**: Validación de formularios en tiempo real
8. **Modal Mejorado**: Diseño más intuitivo con diferentes modos

### 🎨 Mejoras Visuales

- **Cards**: Diseño con tarjetas para mejor organización
- **Colores**: Esquema de colores consistente
- **Iconos**: Iconografía clara y comprensible
- **Tipografía**: Jerarquía visual mejorada
- **Espaciado**: Mejor uso del espacio en blanco

### 🛠️ Funcionalidades

- **Crear**: Nuevos tipos de herramienta
- **Leer**: Visualizar lista y detalles
- **Actualizar**: Editar tipos existentes
- **Eliminar**: Soft delete (marcar como inactivo)
- **Filtrar**: Búsqueda por texto
- **Refrescar**: Actualizar datos manualmente

## Solución de Problemas

### Error de Conexión API
- Verificar que el backend esté ejecutándose en puerto 4000
- Comprobar la configuración en `src/services/api.js`

### Problemas de Dependencias
```bash
rm -rf node_modules package-lock.json
npm install
```

### Error de CORS
- Configurar CORS en el backend para permitir origen `http://localhost:5173`

## Estructura de Archivos
```
src/
├── components/
│   └── Navbar.jsx
├── pages/
│   └── TiposHerramienta.jsx (Mejorado)
├── services/
│   ├── api.js
│   └── tiposService.js
└── utils/
```