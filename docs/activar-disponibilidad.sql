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
GRANT SELECT, INSERT, UPDATE ON dbo.RecursosHidricos TO riegojusto_app;
SELECT name FROM sys.tables WHERE name = 'RecursosHidricos';
