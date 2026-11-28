-- Ejecutar en RiegoJustoDB desde SSMS con el administrador.
-- No elimina ni modifica registros existentes. Se puede ejecutar nuevamente.
IF OBJECT_ID(N'dbo.Usuarios', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Usuarios (
        id INT IDENTITY(1,1) PRIMARY KEY,
        nombre NVARCHAR(150) NOT NULL,
        cedula VARCHAR(13) NOT NULL UNIQUE,
        telefono VARCHAR(12) NOT NULL,
        correo NVARCHAR(254) NOT NULL UNIQUE,
        junta NVARCHAR(150) NOT NULL,
        claveHash VARCHAR(161) NOT NULL,
        rol VARCHAR(10) NOT NULL DEFAULT 'usuario' CHECK (rol IN ('usuario','admin')),
        creado DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;
IF OBJECT_ID(N'dbo.Sesiones', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Sesiones (
        tokenHash BINARY(32) PRIMARY KEY,
        usuarioId INT NOT NULL REFERENCES dbo.Usuarios(id) ON DELETE CASCADE,
        expira DATETIME2 NOT NULL
    );
    CREATE INDEX IX_Sesiones_expira ON dbo.Sesiones(expira);
END;
GRANT SELECT, INSERT ON dbo.Usuarios TO riegojusto_app;
GRANT SELECT, INSERT, DELETE ON dbo.Sesiones TO riegojusto_app;
SELECT name FROM sys.tables WHERE name IN ('Usuarios', 'Sesiones');
