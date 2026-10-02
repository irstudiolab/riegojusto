RiegoJusto

Plataforma web para el reparto de agua de riego con criterios transparentes, justificables y auditables.

Proyecto académico grupal — Proyecto Integrador INF-516, Grupo 08 Universidad Autónoma de Santo Domingo · Facultad de Ciencias · Escuela de Informática Asignatura: Lenguaje de Programación III (INF5160-05) · Semestre 2026-02 Profesor: Edian Franklin Franco De los Santos

El problema

Caso 4 — AguaFrontera, Región Cibao Noroeste.

Los productores de plátano de la zona comparten una misma infraestructura de riego. Cuando el agua escasea, los turnos se acuerdan por teléfono y sin registro, lo que genera conflictos y pérdida de cosechas. Nadie puede comprobar después si el reparto fue justo.

RiegoJusto busca responder una pregunta concreta: ¿quién debe recibir agua primero cuando el recurso no alcanza para todos? — con criterios registrados y públicos en lugar de acuerdos verbales.

Identidad del proyecto
	
Aplicación	RiegoJusto
Dominio hipotético	riegojusto.do
Subdominio futuro	api.riegojusto.do
Región inicial	Cibao Noroeste
Equipo
Integrante	Matrícula	Rol
- Glimmer Wendy Méndez López	100193595	Coordinación de proyecto y documentación
- Henry Jr. Ramón De La Rosa	100625931	Análisis de requerimientos y UX
- Ismailyn María Reyes	100437845	Diseño de interfaz y accesibilidad
- Alejandro Rodríguez Montero	100578292	Arquitectura de datos y backend
- Anyi Carelis Calcaño López	100730165	Pruebas y calidad
  
Estructura
proyecto/
├── index.html
├── estilos.css
└── imagenes/

Stack
HTML5, CSS3 y JavaScript, sin frameworks ni dependencias. El sitio es estático: no requiere servidor de aplicaciones ni proceso de compilación.

Cómo verlo en local

Clona el repositorio y abre index.html en el navegador. No hace falta nada más.

bash
git clone https://github.com/irstudiolab/riegojusto.git
cd riegojusto
Flujo de trabajo

La rama main está protegida: los cambios entran por pull request.

bash
git checkout -b nombre-de-la-tarea
# hacer cambios
git add .
git commit -m "descripción breve del cambio"
git push origin nombre-de-la-tarea

Luego se abre un pull request hacia main desde GitHub.

Convención de nombres de rama: hito2-estilos, hito2-html, hito3-formulario.

Seguimiento de tareas

Las tareas se gestionan en el tablero del proyecto, con los campos Hito y Rol para filtrar por etapa y responsable.

Identidad visual

Paleta aprobada en el Hito 2:

Color	HEX	Uso

- Azul Agua	
#0B5FA5	Marca, navegación, botón primario

- Verde Cultivo	
#2E7D32	Turnos activos y estados de éxito

- Ámbar Alerta	
#E8A317	Avisos y solicitudes pendientes

- Blanco	
#FFFFFF	Fondos principales

- Gris Niebla	
#F4F6F8	Tarjetas y secciones alternas

- Gris Texto	
#1F2933	Texto y títulos

- Gris Borde	
#9AA5B1	Solo bordes y separadores — no apto para texto

- Rojo	
#C62828	Errores, siempre con ícono y texto

Criterios de accesibilidad: contraste mínimo WCAG AA (4.5:1 en texto normal) y ninguna información comunicada únicamente mediante color.

Estado

En desarrollo. Entrega por hitos durante el semestre 2026-02.
