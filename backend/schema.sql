-- Ejecutar en RiegoJustoDB solo cuando las tablas aún no existan.
CREATE TABLE dbo.Productores (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(150) NOT NULL,
    telefono VARCHAR(20)
);
CREATE TABLE dbo.Sectores (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    municipio NVARCHAR(100) NOT NULL
);
CREATE TABLE dbo.Parcelas (
    id INT IDENTITY(1,1) PRIMARY KEY,
    productorId INT NOT NULL REFERENCES dbo.Productores(id),
    sectorId INT NOT NULL REFERENCES dbo.Sectores(id),
    extension DECIMAL(10,2) NOT NULL CHECK (extension > 0),
    cultivo NVARCHAR(100) NOT NULL
);
CREATE TABLE dbo.Turnos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    parcelaId INT NOT NULL REFERENCES dbo.Parcelas(id),
    fecha DATE NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','completado','cancelado')),
    motivo NVARCHAR(500) NOT NULL
);

-- Autenticación y sesiones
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
-- Ejecutar en RiegoJustoDB como administrador. No borra datos.
IF OBJECT_ID(N'dbo.RecursosHidricos', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.RecursosHidricos (
        id INT NOT NULL PRIMARY KEY CHECK (id = 1),
        fuente NVARCHAR(150) NOT NULL,
        capacidad DECIMAL(14,2) NOT NULL CHECK (capacidad > 0),
        volumenInicial DECIMAL(14,2) NOT NULL,
        abastecimiento DECIMAL(14,2) NOT NULL CHECK (abastecimiento >= 0),
        demanda DECIMAL(10,2) NOT NULL CHECK (demanda > 0),
        fechaInicio DATE NOT NULL,
        fechaFin DATE NOT NULL,
        actualizado DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CHECK (volumenInicial >= 0 AND volumenInicial <= capacidad),
        CHECK (fechaFin >= fechaInicio)
    );
END;
