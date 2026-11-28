IF COL_LENGTH('dbo.Usuarios', 'rol') IS NULL
BEGIN
    ALTER TABLE dbo.Usuarios ADD rol VARCHAR(10) NOT NULL
        CONSTRAINT DF_Usuarios_rol DEFAULT 'usuario'
        CONSTRAINT CK_Usuarios_rol CHECK (rol IN ('usuario','admin'));
END;
GO
SELECT id, nombre, correo, rol FROM dbo.Usuarios;