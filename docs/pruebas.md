# Guía de verificación final

- Después de la verificación manual, ejecutar `RUN_DB_TESTS=1 npm test` (Git Bash) y conservar resultado real. La prueba crea y elimina registros temporales propios; no ejecutarla sobre datos reales sin autorización.
- Ejecutar `npm run build` y verificar que no haya errores.
- Registrar, consultar, editar y eliminar productores, sectores, parcelas y turnos desde React, en ese orden para altas y en orden inverso para bajas.
- Intentar eliminar una parcela con un turno vinculado: mensaje de conflicto.
- Probar campos vacíos, extensión negativa, fecha inválida y parcela inexistente mediante API.
- Reiniciar el servidor y confirmar persistencia de registros.
- Conectar SSMS a RiegoJustoDB y ejecutar `consultas.sql`.
- Comprobar móvil (320/375 px), escritorio, zoom 200 %, navegación Tab/Shift+Tab/Enter, foco visible, etiquetas, mensajes y contraste.
- Evaluar con Lighthouse desde Chrome DevTools y WAVE (https://wave.webaim.org/) sobre URL pública o extensión local. Registrar fecha, URL, hallazgos y correcciones. Una auditoría automática no certifica cumplimiento WCAG completo.
- Probar la tarea de crear una parcela y asignarle un turno con un usuario; documentar dificultades sin inventar métricas.
- Una vez publicada, verificar API, interfaz y persistencia tras reinicio. Agregar capturas reales al documento de entrega.
