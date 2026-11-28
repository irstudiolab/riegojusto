
# RiegoJusto — Proyecto Integrador | Grupo 08

Universidad Autónoma de Santo Domingo (UASD)  
Facultad de Ciencias · Escuela de Informática  
Lenguaje de Programación III — INF5160-05  
Caso 4: AguaFrontera, Cibao Noroeste.

## Descripción del proyecto

RiegoJusto es una plataforma web académica orientada a la gestión de parcelas, productores, sectores y turnos de riego, promoviendo la transparencia en la distribución de los recursos hídricos.

Está dirigida a productores agrícolas, juntas de regantes y técnicos de campo.

## Enlaces del proyecto

- Aplicación publicada: [RiegoJusto](https://riegojusto-app-abf8ctepe9g3h7d9.chilecentral-01.azurewebsites.net/#/)
- Repositorio: [GitHub — RiegoJusto](https://github.com/irstudiolab/riegojusto)

## Funcionalidades principales

- Registro, inicio y cierre de sesión.
- Autenticación y sesiones persistentes.
- Roles de usuario y administrador.
- Gestión CRUD de productores, sectores, parcelas y turnos.
- Registro del estado y justificación de los turnos.
- Estimación de disponibilidad hídrica por período.
- Configuración de recursos hídricos exclusiva del administrador.
- Consulta meteorológica mediante Open-Meteo.
- Validación de datos y manejo de errores.
- Diseño responsive y componentes reutilizables.

## Tecnologías utilizadas

| Tecnología | Propósito |
|---|---|
| HTML5 y CSS3 | Estructura y diseño visual |
| JavaScript | Lógica de programación |
| React | Interfaz y componentes reutilizables |
| Vite | Desarrollo y compilación del frontend |
| Node.js | Entorno de ejecución |
| Express | Desarrollo de la API REST |
| Azure SQL Database | Persistencia relacional |
| Open-Meteo | Información meteorológica |
| Git y GitHub | Control de versiones |
| GitHub Actions | Integración y despliegue continuos |
| Azure App Service | Alojamiento web |
| Lighthouse y WAVE | Evaluación de calidad y accesibilidad |

## Arquitectura

La aplicación utiliza una arquitectura de tres capas:

1. Presentación: React y Vite.
2. Lógica de negocio: Node.js y Express.
3. Persistencia: Azure SQL Database.

El frontend consume la API REST mediante fetch y recibe respuestas en formato JSON. Express procesa las solicitudes, aplica las validaciones y ejecuta consultas SQL parametrizadas.

En producción, Express sirve el frontend compilado y la API desde el mismo origen HTTPS.

## Estructura del repositorio

- `frontend/`: aplicación React, componentes, formularios, tablas, estilos y recursos gráficos.
- `backend/`: API REST, autenticación, validaciones, conexión SQL y lógica de negocio.
- `docs/`: documentación técnica, consultas SQL, scripts complementarios y pruebas.
- `legacy/`: versiones originales correspondientes a los primeros hitos del proyecto.
- `.github/workflows/`: configuración del pipeline CI/CD.
- `README.md`: documentación e instrucciones de ejecución.
- `package.json`: comandos generales del proyecto.

## Base de datos

La aplicación utiliza Azure SQL Database, con la base de datos RiegoJustoDB alojada en France Central.

El modelo relacional contiene siete tablas:

| Tabla | Propósito |
|---|---|
| Productores | Información de productores agrícolas |
| Sectores | Sectores y municipios |
| Parcelas | Parcelas, extensión y cultivo |
| Turnos | Asignaciones y justificaciones de riego |
| Usuarios | Cuentas, credenciales protegidas y roles |
| Sesiones | Administración de sesiones |
| RecursosHidricos | Configuración de disponibilidad hídrica |

Se utilizan claves primarias, claves foráneas, restricciones de integridad y consultas parametrizadas.

Los registros se conservan independientemente de los reinicios o despliegues de la aplicación.

## API REST

La API propia dispone de 26 endpoints.

### Recursos agrícolas — 20 endpoints

Cada recurso admite las siguientes operaciones:

| Método | Ruta | Operación |
|---|---|---|
| GET | /api/recurso | Listar registros |
| GET | /api/recurso/:id | Consultar registro |
| POST | /api/recurso | Crear registro |
| PATCH | /api/recurso/:id | Actualizar registro |
| DELETE | /api/recurso/:id | Eliminar registro |

Recursos disponibles:

- `/api/productores`
- `/api/sectores`
- `/api/parcelas`
- `/api/turnos`

### Autenticación — 4 endpoints

| Método | Ruta | Operación |
|---|---|---|
| POST | /api/auth/registro | Registrar usuario |
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/auth/me | Consultar sesión |
| POST | /api/auth/logout | Cerrar sesión |

### Disponibilidad hídrica — 2 endpoints

| Método | Ruta | Operación |
|---|---|---|
| GET | /api/disponibilidad | Consultar disponibilidad |
| PUT | /api/disponibilidad | Actualizar configuración |

La actualización de recursos hídricos requiere permisos de administrador.

Consultar la documentación complementaria en `docs/api.md`.

## Autenticación y seguridad

La aplicación incorpora dos roles:

- Usuario: consulta información y realiza operaciones agrícolas autorizadas.
- Administrador: dispone adicionalmente de permisos para configurar los recursos hídricos.

Las contraseñas se protegen mediante scrypt y sal aleatoria. Las sesiones utilizan cookies HttpOnly, SameSite Strict y Secure en producción.

Las credenciales de conexión a SQL se gestionan mediante variables de entorno. No deben almacenarse en GitHub ni exponerse en el frontend.

El prototipo no implementa aislamiento de registros por propietario de parcela.

## Disponibilidad hídrica

El administrador configura la fuente, capacidad, volumen inicial, abastecimiento acumulado, demanda por tarea y período de evaluación.

El sistema estima los siguientes indicadores:

- Agua asignada: volumen inicial más abastecimiento acumulado.
- Consumo: demanda correspondiente a turnos completados.
- Reserva: demanda correspondiente a turnos pendientes.
- Agua libre: volumen restante después del consumo y las reservas.
- Déficit: demanda que supera el agua asignada.

Los turnos cancelados no descuentan disponibilidad.

Open-Meteo proporciona información meteorológica orientativa. El abastecimiento hídrico se actualiza manualmente.

La sección "Cómo funciona" explica el modelo y sus limitaciones.

## Instalación local

### Requisitos

- Node.js 24 LTS recomendado.
- npm.
- Git.
- Acceso autorizado a Azure SQL Database.
- SQL Server Management Studio (SSMS), opcional.

### 1. Clonar el repositorio

```bash
git clone https://github.com/irstudiolab/riegojusto.git
cd riegojusto
```

### 2. Configurar la base de datos

Para una instalación nueva, revisar y ejecutar los scripts correspondientes en Azure SQL:

- `backend/schema.sql`
- `docs/usuario-app.sql`
- `docs/activar-autenticacion.sql`
- `docs/activar-disponibilidad.sql`
- `docs/activar-roles.sql`

Ejecutar únicamente los scripts necesarios según la estructura existente y en el orden correspondiente.

Crear un usuario SQL de aplicación con los permisos necesarios. No utilizar credenciales del administrador del servidor en el backend.

Autorizar la dirección IP del equipo de desarrollo mediante las reglas del firewall.

### 3. Configurar las variables de entorno

Copiar el archivo de ejemplo:

```bash
cp backend/.env.example backend/.env
```

Completar los valores correspondientes:

```env
DB_SERVER=servidor.database.windows.net
DB_DATABASE=RiegoJustoDB
DB_USER=usuario_aplicacion
DB_PASSWORD=contraseña_privada
DB_PORT=1433
```

No incluir credenciales reales en el repositorio.

### 4. Instalar las dependencias

Desde la raíz del proyecto:

```bash
npm run setup
```

### 5. Ejecutar la aplicación

Terminal 1 — Backend:

```bash
npm run dev:api
```

Terminal 2 — Frontend:

```bash
npm run dev:web
```

Direcciones locales:

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

Vite redirige las solicitudes `/api` al backend.

## Flujo de uso

1. Registrar una cuenta ficticia e iniciar sesión.
2. Acceder a Servicios → Registrar parcela.
3. Registrar un productor.
4. Registrar un sector.
5. Crear una parcela asociada al productor y sector.
6. Registrar un turno con fecha, estado y justificación.
7. Consultar la disponibilidad hídrica.

Los administradores pueden modificar los parámetros de disponibilidad desde el módulo correspondiente.

## Consultas SQL

Las consultas cruzadas se encuentran en `docs/consultas.sql`.

Ejemplo de consulta de turnos relacionados con productores, parcelas y sectores:

```sql
SELECT
    pr.nombre AS productor,
    s.nombre AS sector,
    s.municipio,
    p.cultivo,
    t.fecha,
    t.estado,
    t.motivo
FROM dbo.Turnos t
INNER JOIN dbo.Parcelas p
    ON p.id = t.parcelaId
INNER JOIN dbo.Productores pr
    ON pr.id = p.productorId
INNER JOIN dbo.Sectores s
    ON s.id = p.sectorId
ORDER BY t.fecha;
```

Las consultas pueden ejecutarse mediante SSMS o el editor de consultas de Azure Portal.

## Aseguramiento de calidad (QA)

La evaluación del proyecto contempla:

- Pruebas funcionales CRUD.
- Validaciones positivas y negativas.
- Autenticación y autorización.
- Integridad referencial.
- Persistencia de datos.
- Consultas SQL cruzadas.
- Consumo de APIs.
- Disponibilidad hídrica.
- Diseño responsive.
- Accesibilidad y usabilidad.
- Compilación y publicación.

El informe académico documenta los 19 casos aprobados durante la validación final del equipo, sus evidencias y la matriz de trazabilidad.

### Pruebas automatizadas

En Git Bash:

```bash
RUN_DB_TESTS=1 QA_EMAIL="correo_de_prueba" QA_PASSWORD="clave_de_prueba" npm test
```

Se requiere una cuenta ficticia existente. La prueba integral crea y elimina registros temporales y verifica las operaciones de la API.

Consultar `docs/pruebas.md` para información complementaria.

## Compilación de producción

```bash
npm run setup
npm run build
npm start
```

Express sirve el frontend compilado y la API REST desde el mismo origen.

## Publicación en Azure

La aplicación está publicada mediante Azure App Service.

| Recurso | Configuración |
|---|---|
| App Service | riegojusto-app |
| Región de alojamiento | Chile Central |
| Base de datos | Azure SQL Database |
| Región de base de datos | France Central |
| Sistema operativo | Linux |
| Entorno | Node.js 24 LTS |
| Plan de alojamiento | F1 |
| Rama de producción | main |
| Automatización | GitHub Actions |
| Protocolo | HTTPS |

El pipeline CI/CD realiza automáticamente:

1. Instalación de dependencias.
2. Compilación del frontend React.
3. Empaquetado de los archivos de producción.
4. Autenticación con Azure mediante OIDC.
5. Despliegue en Azure App Service.

Las variables de conexión se configuran directamente en Azure App Service.

El plan gratuito puede presentar tiempos de arranque adicionales después de períodos de inactividad.

## Alcance y limitaciones

RiegoJusto es un prototipo académico.

La plataforma no mide físicamente el agua disponible ni asigna prioridades automáticamente. Los cálculos representan estimaciones basadas en los parámetros registrados.

Se deben utilizar exclusivamente datos ficticios. La aplicación no está destinada a gestionar información agrícola real sin una evaluación adicional de seguridad y operación.

## Integrantes — Grupo 08

| Integrante | Matrícula |
|---|---|
| Henry Jr. Ramon De La Rosa | 100625931 |
| Glimmer Wendy Méndez López | 100193595 |
| Ismailyn María Reyes | 100437845 |
| Anyi Carelis Calcaño López | 100730165 |

Profesor: Edian Franklin Franco De los Santos.

Universidad Autónoma de Santo Domingo — 2026.

