# 🎨 Frontend - Ferretería POS

Aplicación web React para el sistema de punto de venta de la ferretería.

## 🚀 Servidores Activos

- **Backend API**: http://localhost:4000
- **Frontend React**: http://localhost:5173

## 📋 Características Implementadas

### ✅ Tipos de Herramienta
- **Lista completa** con tabla responsive
- **Crear** nuevos tipos de herramienta
- **Editar** tipos existentes
- **Ver** detalles de cada tipo
- **Eliminar** con confirmación (soft delete)
- **Estados** activo/inactivo con chips visuales
- **Fechas** formateadas correctamente
- **Alertas** de éxito y error
- **Modal** responsive para formularios

### 🔧 Funcionalidades Técnicas
- **Material-UI** para componentes y diseño
- **Axios** para comunicación con API
- **Estado local** con React hooks
- **Manejo de errores** robusto
- **Formularios** controlados
- **Confirmaciones** para acciones destructivas

## 🎯 Páginas Implementadas

| Página | Estado | Descripción |
|--------|--------|-------------|
| **Tipos de Herramienta** | ✅ Completa | CRUD completo con interfaz moderna |
| **Productos** | 🔄 Pendiente | Por implementar |
| **Tiendas** | 🔄 Pendiente | Por implementar |
| **Empleados** | 🔄 Pendiente | Por implementar |
| **Inventario** | 🔄 Pendiente | Por implementar |

## 📱 Navegación

La aplicación usa un **navbar superior** con navegación por pestañas:
- 🔧 Tipos de Herramienta
- 📦 Productos  
- 🏪 Tiendas
- 👥 Empleados
- 📊 Inventario

## 🎨 Diseño

- **Material Design** con Material-UI
- **Responsive** para desktop y mobile
- **Tema personalizado** con colores corporativos
- **Iconografía** consistente
- **Alertas** y **confirmaciones** user-friendly

## 🛠️ Tecnologías

- **React 19** con hooks
- **Material-UI (MUI)** para UI components
- **Axios** para HTTP requests
- **Vite** para development server
- **ESLint** para code quality

## 📋 Uso de la Interfaz

### Tipos de Herramienta

1. **Ver lista**: Se carga automáticamente al ingresar
2. **Crear nuevo**:
   - Click en "Nuevo Tipo"
   - Llenar nombre (requerido) y descripción
   - Click en "Crear"
3. **Editar existente**:
   - Click en ícono de lápiz
   - Modificar campos necesarios
   - Click en "Actualizar"
4. **Ver detalles**:
   - Click en ícono de ojo
   - Ver información completa
5. **Eliminar**:
   - Click en ícono de basura
   - Confirmar en el popup

## 🔄 Próximos Pasos

1. **Implementar Productos** con relación a tipos
2. **Implementar Tiendas** con gestión de sucursales
3. **Implementar Empleados** con asignación de tiendas
4. **Implementar Inventario** con control multi-tienda
5. **Dashboard** con estadísticas y gráficos
6. **Sistema de autenticación** con login
7. **Reportes** y exportación de datos+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
