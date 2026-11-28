# RiegoJusto — Proyecto Integrador INF-516, Grupo 08

Universidad Autónoma de Santo Domingo · Lenguaje de Programación III · Caso 4 AguaFrontera, Cibao Noroeste.

Plataforma académica de gestión de parcelas y turnos de riego con justificación registrada. Usuarios: productores, juntas de regantes y técnicos de campo.

## Instalación local

Node.js 24 LTS recomendado (Node 22.13+ y versión compatible con Vite), npm y acceso autorizado a Azure SQL Database. SSMS es el cliente opcional para administrar la base de datos.

1. Crear una base de datos Azure SQL y ejecutar `backend/schema.sql` desde SSMS si aún no existen las tablas. Si ya están creadas, no volver a ejecutar.
2. Crear un usuario de aplicación con permisos CRUD sobre las cuatro tablas agrícolas, según `docs/usuario-app.sql`. No usar credenciales de administrador en el backend publicado. Ejecutar además `docs/activar-autenticacion.sql` y `docs/activar-disponibilidad.sql` para crear Usuarios/Sesiones/RecursosHidricos si faltan y conceder los permisos necesarios.
3. Copiar `backend/.env.example` a `backend/.env` y completar contraseña localmente. No subir `.env` a GitHub. Configurar firewall para permitir la IP del equipo de desarrollo.
4. Ejecutar `npm run setup` desde la raíz. Si se está aplicando el parche de Azure SQL por primera vez, ejecutar antes `npm install --prefix backend` para actualizar el lockfile.
5. Ejecutar `npm run dev:api` y, en otra terminal, `npm run dev:web`. Abrir http://localhost:5173. Vite redirige `/api` al backend de puerto 3000.

## Arquitectura

Usuario → React/Vite → API REST Node.js/Express → Azure SQL Database → JSON → React. API externa: Open-Meteo.

- `frontend/`: interfaz React, identidad visual original, CSS, formularios y tablas reutilizables.
- `backend/`: Express, conexión SQL cifrada, cuatro recursos agrícolas y veinte endpoints CRUD, más cuatro endpoints de autenticación y dos de disponibilidad (26 en total). `schema.sql` reproduce la estructura de la base.
- `docs/`: documentación API, consultas SQL, trazabilidad y guía de pruebas.
- `legacy/`: hitos originales en HTML/CSS, como referencia.

## Registro y persistencia

Crear una cuenta ficticia e iniciar sesión. En Servicios → Registrar parcela, registrar productor y sector, después la parcela. En Turnos, elegir la parcela y registrar el turno. Los registros se guardan en Azure SQL; consultar con SSMS usando `docs/consultas.sql`. Las claves foráneas impiden eliminar registros que todavía tienen dependencias. No se insertan datos automáticamente. Ver [API REST](docs/api.md).

## Pruebas y publicación

`npm run build` compila el frontend. `npm test` solo ejecuta la prueba de integración si se habilita expresamente `RUN_DB_TESTS=1` (en Git Bash: `RUN_DB_TESTS=1 npm test`); crea y elimina registros temporales; requiere QA_EMAIL y QA_PASSWORD de una cuenta ficticia existente. Primero realizar pruebas manuales desde la interfaz. Ver `docs/pruebas.md`.

Para ejecutar una compilación de producción: `npm run setup`, `npm run build`, `npm start`. Express sirve el frontend y `/api` en el mismo origen. Para Azure App Service definir las variables `DB_SERVER`, `DB_DATABASE`, `DB_USER`, `DB_PASSWORD`, `DB_PORT` en configuración de entorno y permitir las conexiones autorizadas. No publicar `.env`. El despliegue y la auditoría de accesibilidad siguen pendientes de validación.

## Alcance

Prototipo académico con registro, inicio/cierre de sesión y sesiones persistentes en Azure SQL. Las escrituras agrícolas requieren una sesión válida; las consultas son públicas y las cuentas comparten los mismos permisos (no hay roles ni separación por propietario). Contraseñas con scrypt y sal aleatoria; cookie HttpOnly/SameSite Strict, Secure en producción. Usar únicamente datos ficticios. No hay algoritmo automático de prioridades ni medición de agua real. No utilizar en producción real.

Repositorio original: https://github.com/irstudiolab/riegojusto. Conservar historial y rama de integración.

## Disponibilidad estimada

En Disponibilidad, inicia sesión y configura fuente simulada, capacidad, volumen inicial, abastecimiento acumulado, demanda y período. Cada turno dentro del período aporta consumo (completado) o reserva (pendiente) según la extensión actual de su parcela. Los cancelados no descuentan. Actualiza manualmente el abastecimiento y el período; no es un sistema de medición real. La ruta Cómo funciona explica el cálculo y Open-Meteo muestra precipitación prevista como orientación.
