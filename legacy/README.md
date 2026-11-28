# RiegoJusto

Plataforma web para el reparto de agua de riego con criterios transparentes,
justificables y auditables.

**Proyecto académico grupal** — Proyecto Integrador INF-516, Grupo 08
Universidad Autónoma de Santo Domingo · Facultad de Ciencias · Escuela de Informática
Asignatura: Lenguaje de Programación III (INF5160-05) · Semestre 2026-02
Profesor: Edian Franklin Franco De los Santos

---

## El problema

Caso 4 — AguaFrontera, Región Cibao Noroeste.

Los productores de plátano de la zona comparten una misma infraestructura de riego.
Cuando el agua escasea, los turnos se acuerdan por teléfono y sin registro, lo que
genera conflictos y pérdida de cosechas. Nadie puede comprobar después si el reparto
fue justo.

RiegoJusto responde una pregunta concreta: **¿quién debe recibir agua primero cuando
el recurso no alcanza para todos?** — con criterios registrados y públicos en lugar
de acuerdos verbales.

## Identidad del proyecto

| | |
|---|---|
| Aplicación | RiegoJusto |
| Descriptor | Tecnología para el agro |
| Dominio hipotético | `riegojusto.do` |
| Subdominio futuro | `api.riegojusto.do` |
| Región inicial | Cibao Noroeste |

Las regiones futuras se identificarán por ruta (`riegojusto.do/cibao-noroeste`),
no por subdominio. El esquema por subdominio queda reservado para el caso en que
cada junta de regantes opere de forma administrativamente independiente.

## Equipo

| Integrante | Matrícula | Rol |
|---|---|---|
| Glimmer Wendy Méndez López | 100193595 | Coordinación de proyecto y documentación |
| Henry Jr. Ramón De La Rosa | 100625931 | Análisis de requerimientos y UX |
| Ismailyn María Reyes | 100437845 | Diseño de interfaz y accesibilidad |
| Alejandro Rodríguez Montero | 100578292 | Arquitectura de datos y backend |
| Anyi Carelis Calcaño López | 100730165 | Pruebas y calidad |

---

## Estructura

```
proyecto/
├── index.html            Portada — única página desarrollada
├── turnos.html
├── disponibilidad.html
├── acerca.html
├── contactos.html
├── registro.html         Formulario de creación de cuenta
├── login.html            Formulario de inicio de sesión
├── parcela.html
├── solicitud.html
├── estilos.css           Hoja de estilos única para todo el sitio
└── imagenes/
```

### Estado de las páginas

| Página | Contenido | Estado |
|---|---|---|
| `index.html` | Portada, problema, adelanto de turnos, funcionalidades, criterios, usuarios | Desarrollada |
| `turnos.html` | Calendario completo del sector por código de parcela | En desarrollo |
| `disponibilidad.html` | Agua disponible e histórico del sector | En desarrollo |
| `acerca.html` | Criterios completos, qué es público y quiénes somos | En desarrollo |
| `contactos.html` | Teléfonos de la junta, soporte y reporte de averías | En desarrollo |
| `registro.html` | Crear cuenta | Formulario maquetado |
| `login.html` | Iniciar sesión | Formulario maquetado |
| `parcela.html` | Registrar parcela | En desarrollo |
| `solicitud.html` | Solicitar riego | En desarrollo |

Las páginas en desarrollo comparten encabezado, navegación, footer y estilos con la
portada, de modo que la navegación funciona completa desde el primer momento.

## Navegación

```
[logo]   Servicios ▾ · Turnos · Disponibilidad · Acerca · Contactos
                                    Iniciar sesión   [ Regístrate ]
```

`Servicios` agrupa *Registrar parcela* y *Solicitar riego*, las dos acciones que
requieren cuenta. En pantallas menores a 768 px el menú se repliega en un botón
hamburguesa.

## Stack

HTML5 y CSS3, sin frameworks ni dependencias. El sitio es estático: no requiere
servidor de aplicaciones ni proceso de compilación.

En esta etapa no se utiliza JavaScript. El menú desplegable y el submenú funcionan
con CSS: un `checkbox` oculto controla la apertura en móvil, y `:hover` junto con
`:focus-within` despliegan el submenú en escritorio. La validación de los
formularios usa los atributos nativos de HTML (`required`, `minlength`, `type`).

## Cómo verlo en local

Clona el repositorio y abre `index.html` en el navegador. No hace falta nada más.

```bash
git clone https://github.com/irstudiolab/riegojusto.git
cd riegojusto
```

## Flujo de trabajo

La rama `main` está protegida: los cambios entran por pull request.

```bash
git checkout -b nombre-de-la-tarea
# hacer cambios
git add .
git commit -m "descripción breve del cambio"
git push origin nombre-de-la-tarea
```

Luego se abre un pull request hacia `main` desde GitHub.

Convención de nombres de rama: `hito2-estilos`, `hito2-html`, `hito3-formulario`.

## Seguimiento de tareas

Las tareas se gestionan en el tablero del proyecto, con los campos `Hito` y `Rol`
para filtrar por etapa y responsable.

---

## Identidad visual

### Logotipo

Propuesta seleccionada en el Hito 2: **Gota + Balanza**. La gota representa el
recurso escaso y la balanza, el reparto con criterios justos. El punto ámbar marca
el fiel de la balanza, es decir, el momento de asignar el turno.

Archivos en `imagenes/`: versión principal a color, versión monocromática en
positivo y negativo, e isotipo para favicon.

### Paleta

La paleta definida en el Hito 2 se revisó al aplicarla en pantalla. El azul y el
ámbar se conservan porque forman parte del logotipo; los neutros fríos se
sustituyeron por verdes y tierra, coherentes con el contexto agrícola del proyecto.

| Color | HEX | Uso |
|---|---|---|
| Verde Bosque | `#1E3F20` | Encabezados, footer y fondos oscuros |
| Verde Olivo | `#3B5323` | Botón primario y acentos |
| Tierra | `#8C6D53` | Bordes y detalles decorativos |
| Crema | `#F5F2EB` | Fondo general |
| Blanco | `#FFFFFF` | Barra superior, tarjetas y secciones |
| Texto | `#262220` | Texto principal |
| Borde suave | `#E3DCD2` | Separadores |
| Azul Agua | `#0B5FA5` | Presente en el isotipo |
| Ámbar de marca | `#E8A317` | Filos, estados y acentos sobre fondo oscuro |
| Ámbar tostado | `#8A4E0A` | Ámbar legible como texto sobre fondos claros |
| Rojo | `#C62828` | Turnos vencidos y errores |

### Tipografía y espaciado

Se usa la pila tipográfica del sistema, sin fuentes descargables: el público objetivo
accede desde teléfonos de gama baja con conectividad intermitente, y una fuente web
añadiría peso y un parpadeo de texto al cargar.

Tamaño base 17 px en móvil y 18 px desde 768 px. Escala de espaciado de 8 px.

### Accesibilidad

- Contraste mínimo WCAG AA: 4.5:1 en texto normal. Todas las combinaciones de la
  interfaz fueron verificadas; la más baja alcanza 5.42:1.
- El ámbar de marca `#E8A317` se usa como filo y como fondo, nunca como texto sobre
  fondo claro, donde no alcanzaría el mínimo.
- Ningún estado se comunica solo con color: los turnos llevan siempre la palabra
  escrita (*Completado*, *Pendiente*, *Vencido*).
- Toda imagen lleva texto alternativo y todo campo de formulario, su etiqueta
  asociada.
- Las áreas táctiles de la navegación respetan el mínimo recomendado.

---

## Estado

En desarrollo. Entrega por hitos durante el semestre 2026-02.
