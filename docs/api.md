# API REST — RiegoJusto

Base local: `http://localhost:3000/api`. Formato JSON. 20 endpoints (5 por recurso).

| Recurso | GET lista | GET detalle | POST | PATCH | DELETE |
|---|---|---|---|---|---|
| Productores | /productores | /productores/:id | /productores | /productores/:id | /productores/:id |
| Sectores | /sectores | /sectores/:id | /sectores | /sectores/:id | /sectores/:id |
| Parcelas | /parcelas | /parcelas/:id | /parcelas | /parcelas/:id | /parcelas/:id |
| Turnos | /turnos | /turnos/:id | /turnos | /turnos/:id | /turnos/:id |

Cuerpo POST (usar IDs reales devueltos por la API):

- Productores: `{"nombre":"Productor de prueba","telefono":null}`. Teléfono opcional.
- Sectores: `{"nombre":"Sector Norte","municipio":"Monte Cristi"}`.
- Parcelas: `{"productorId":1,"sectorId":1,"extension":25,"cultivo":"Arroz"}`.
- Turnos: `{"parcelaId":1,"fecha":"2026-11-28","estado":"pendiente","motivo":"Cultivo en crecimiento"}`.

PATCH admite subconjuntos de esos campos. No acepta claves desconocidas. GET devuelve un arreglo u objeto. POST devuelve 201 y PATCH 200 con `{"datos":{...}}`. DELETE devuelve 200 con `{"mensaje":"Registro eliminado"}`. Los GET de parcelas y turnos incluyen nombres relacionados mediante JOIN.

Errores JSON `{"error":"..."}`: 400 para datos inválidos, 404 para recursos/rutas inexistentes, 409 para restricciones de integridad referencial, 413 para solicitud demasiado grande, 500 para errores internos. Las fechas usan YYYY-MM-DD. La extensión tiene dos decimales y debe ser positiva. Las consultas son parametrizadas y la contraseña se mantiene fuera del frontend y de Git.
