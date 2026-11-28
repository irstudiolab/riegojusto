-- Ejecutar en RiegoJustoDB después de registrar información desde la aplicación.
SELECT * FROM dbo.Productores;
SELECT * FROM dbo.Sectores;
SELECT * FROM dbo.Parcelas;
SELECT * FROM dbo.Turnos;

-- Parcelas y sus productores/sectores.
SELECT p.id, pr.nombre AS productor, s.nombre AS sector, s.municipio, p.extension, p.cultivo
FROM dbo.Parcelas p JOIN dbo.Productores pr ON pr.id=p.productorId
JOIN dbo.Sectores s ON s.id=p.sectorId;

-- Turnos con los datos de las cuatro tablas.
SELECT t.id,pr.nombre AS productor,s.municipio,p.cultivo,t.fecha,t.estado,t.motivo
FROM dbo.Turnos t JOIN dbo.Parcelas p ON p.id=t.parcelaId
JOIN dbo.Productores pr ON pr.id=p.productorId JOIN dbo.Sectores s ON s.id=p.sectorId
ORDER BY t.fecha;

-- Turnos pendientes por sector (incluye sectores sin turnos pendientes).
SELECT s.id,s.nombre,COUNT(t.id) AS pendientes
FROM dbo.Sectores s LEFT JOIN dbo.Parcelas p ON p.sectorId=s.id
LEFT JOIN dbo.Turnos t ON t.parcelaId=p.id AND t.estado='pendiente'
GROUP BY s.id,s.nombre;

-- Productores sin turnos asignados.
SELECT pr.id,pr.nombre FROM dbo.Productores pr
WHERE NOT EXISTS (SELECT 1 FROM dbo.Parcelas p JOIN dbo.Turnos t ON t.parcelaId=p.id WHERE p.productorId=pr.id);
