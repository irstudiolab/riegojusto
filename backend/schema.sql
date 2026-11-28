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
