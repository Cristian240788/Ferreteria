-- Opcional: crear usuario de aplicación (ejecutar con el usuario maestro)
USE master;
IF SUSER_ID('appuser') IS NULL
BEGIN
  CREATE LOGIN appuser WITH PASSWORD = 'ChangeMe123!';
  ALTER LOGIN appuser ENABLE;
END
GO

USE FerreteriaPOS;
IF USER_ID('appuser') IS NULL
BEGIN
  CREATE USER appuser FOR LOGIN appuser;
  ALTER ROLE db_owner ADD MEMBER appuser;
END
GO

-- Datos base
IF NOT EXISTS (SELECT 1 FROM MetodosPago WHERE Nombre = 'Efectivo')
  INSERT INTO MetodosPago (Nombre, Activo, FechaAlta) VALUES ('Efectivo', 1, CONVERT(varchar(20), GETDATE(), 126));
IF NOT EXISTS (SELECT 1 FROM MetodosPago WHERE Nombre = 'Tarjeta')
  INSERT INTO MetodosPago (Nombre, Activo, FechaAlta) VALUES ('Tarjeta', 1, CONVERT(varchar(20), GETDATE(), 126));

IF NOT EXISTS (SELECT 1 FROM Tiendas WHERE Nombre = 'Tienda Central')
  INSERT INTO Tiendas (Nombre, Direccion, Activo, FechaAlta) VALUES ('Tienda Central', 'Zona 1', 1, CONVERT(varchar(20), GETDATE(), 126));

IF NOT EXISTS (SELECT 1 FROM TiposHerramienta WHERE Nombre = 'Herramienta Manual')
  INSERT INTO TiposHerramienta (Nombre, Activo, FechaCreacion) VALUES ('Herramienta Manual', 1, CONVERT(varchar(20), GETDATE(), 126));

IF NOT EXISTS (SELECT 1 FROM Productos WHERE SKU = 'HAM-001')
  INSERT INTO Productos (SKU, Nombre, TipoID, PrecioBase, Activo, FechaAlta)
  SELECT 'HAM-001', 'Martillo', t.TipoID, 55.00, 1, CONVERT(varchar(20), GETDATE(), 126)
  FROM TiposHerramienta t WHERE t.Nombre = 'Herramienta Manual';

-- Añade inventario inicial si no existe
DECLARE @TiendaID INT = (SELECT TOP 1 TiendaID FROM Tiendas ORDER BY TiendaID);
DECLARE @ProductoID INT = (SELECT TOP 1 ProductoID FROM Productos WHERE SKU='HAM-001');
IF NOT EXISTS (SELECT 1 FROM Inventario WHERE TiendaID=@TiendaID AND ProductoID=@ProductoID)
BEGIN
  INSERT INTO Inventario (TiendaID, ProductoID, Stock, FechaActualizacion)
  VALUES (@TiendaID, @ProductoID, 20, CONVERT(varchar(20), GETDATE(), 126));
END
GO

-- Usuario temporal: admin / admin
-- Crea Rol 'Admin' si no existe
IF NOT EXISTS (SELECT 1 FROM Roles WHERE Nombre = 'Admin')
BEGIN
  INSERT INTO Roles (Nombre, Descripcion, Activo, FechaAlta)
  VALUES ('Admin', 'Administrador del sistema', 1, CONVERT(varchar(20), GETDATE(), 126));
END

-- Crear empleado para el usuario admin si no existe (DPI único)
DECLARE @AdminEmpleadoID INT = (SELECT TOP 1 EmpleadoID FROM Empleados WHERE DPI = '9999999999999');
IF @AdminEmpleadoID IS NULL
BEGIN
  INSERT INTO Empleados (Nombre, Apellido, DPI, Telefono, Correo, Puesto, FechaIngreso, Activo)
  VALUES ('Admin', 'System', '9999999999999', NULL, 'admin@local', 'Administrador', CONVERT(varchar(20), GETDATE(), 126), 1);
  SET @AdminEmpleadoID = SCOPE_IDENTITY();
END

-- Crear usuario 'admin' con contraseña 'admin' si no existe
IF NOT EXISTS (SELECT 1 FROM Usuarios WHERE Usuario = 'admin')
BEGIN
  DECLARE @Salt NVARCHAR(36) = CONVERT(NVARCHAR(36), NEWID());
  DECLARE @Password NVARCHAR(200) = N'admin';
  DECLARE @Hash VARBINARY(32) = HASHBYTES('SHA2_256', CONVERT(VARBINARY(4000), (@Password + @Salt)));
  INSERT INTO Usuarios (EmpleadoID, Usuario, HashClave, Salt, Activo, FechaAlta)
  VALUES (@AdminEmpleadoID, 'admin', @Hash, @Salt, 1, CONVERT(varchar(20), GETDATE(), 126));
END

-- Asignar rol Admin al usuario 'admin' si no está asignado
DECLARE @AdminUsuarioID INT = (SELECT TOP 1 UsuarioID FROM Usuarios WHERE Usuario = 'admin');
DECLARE @RolAdminID INT = (SELECT TOP 1 RolID FROM Roles WHERE Nombre = 'Admin');
IF @AdminUsuarioID IS NOT NULL AND @RolAdminID IS NOT NULL
BEGIN
  IF NOT EXISTS (SELECT 1 FROM UsuarioRol WHERE UsuarioID = @AdminUsuarioID AND RolID = @RolAdminID)
  BEGIN
    INSERT INTO UsuarioRol (UsuarioID, RolID, FechaAlta) VALUES (@AdminUsuarioID, @RolAdminID, CONVERT(varchar(20), GETDATE(), 126));
  END
END
GO
