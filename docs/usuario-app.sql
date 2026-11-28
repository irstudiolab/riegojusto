-- Ejecutar una sola vez en RiegoJustoDB desde SSMS con la cuenta administradora.
-- Sustituir el marcador por una contraseña nueva y segura, distinta a la del administrador.
-- NO guardar la versión con contraseña en el repositorio.
CREATE USER riegojusto_app WITH PASSWORD = 'REEMPLAZAR_CON_TU_CONTRASENA';
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.Productores TO riegojusto_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.Sectores TO riegojusto_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.Parcelas TO riegojusto_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.Turnos TO riegojusto_app;
