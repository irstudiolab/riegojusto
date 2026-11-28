# API REST — RiegoJusto

Base local: `http://localhost:3000/api`. Formato JSON. 20 endpoints agrícolas (5 por recurso), 4 de autenticación y 2 de disponibilidad (26 en total). POST/PATCH/DELETE agrícolas requieren sesión válida (401 si no existe); GET es público.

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

## Autenticación

- `POST /auth/registro` — 201. JSON: `{"nombre":"Juan QA","cedula":"000-0000000-0","telefono":"809-000-0000","correo":"juan.qa@example.com","junta":"Monte Cristi","clave":"RiegoQA2026!"}`. 400 inválido, 409 correo/cédula duplicados.
- `POST /auth/login` — 200 y cookie de sesión HttpOnly (8 horas); 401 credenciales incorrectas. JSON: correo y clave.
- `GET /auth/me` — 200 con `usuario` (id, nombre, correo y rol) o null.
- `POST /auth/logout` — 200, revoca sesión y borra cookie. JSON `{}`.

Las credenciales nunca se devuelven por API. Las sesiones guardan solo hash del token. Usar HTTPS en producción. El registro asigna el rol usuario por defecto; la promoción a admin se realiza desde SSMS por el administrador SQL. Los registros agrícolas siguen compartidos entre cuentas autenticadas, sin propietario por parcela; usar datos ficticios.

## Disponibilidad estimada (modelo académico)

- `GET /disponibilidad` — 200, devuelve `{config,resumen}` (null antes de configurar). El balance se calcula con las parcelas y los turnos dentro del período. Los campos de edición volumenInicial, abastecimiento y actualizado solo se devuelven a administradores.
- `PUT /disponibilidad` — 200; requiere rol admin validado en el servidor. Crea o reemplaza la configuración única; 400 para valores inválidos, 401 sin sesión, 403 para usuarios sin permiso. Ejemplo ficticio: `{"fuente":"Presa de referencia (simulada)","capacidad":10000,"volumenInicial":8000,"abastecimiento":1500,"demanda":3.14,"fechaInicio":"2026-11-01","fechaFin":"2026-11-30"}`.

El volumen asignado es inicial + recargas acumuladas; las recargas pueden superar la capacidad de referencia a lo largo del período. La demanda es un supuesto por tarea y turno, no un dato real. Los turnos completados representan consumo y los pendientes reserva. No hay histórico de configuraciones.
