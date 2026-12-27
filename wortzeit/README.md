# Wortzeit · 1.0.0

[Abrir la aplicación](https://juancpa99.github.io/pastelitos/wortzeit/) · [Investigación, libro y requisitos](INVESTIGACION.md)

Aplicación de alemán para hispanohablantes. En Hoy, elige una sesión diaria o una práctica libre por nivel, categoría y tarea. Escribe antes de ver la respuesta. Confirma el fallo o indica cuánto esfuerzo te costó. Se guarda cada valoración, aunque salgas sin acabar. En Biblioteca puedes añadir una tarjeta de doble dirección. En Ajustes puedes exportar datos y restaurarlos en otro navegador.

## Decisiones técnicas

- HTML semántico, CSS adaptable y módulos ES directos. El proyecto es pequeño y estático. React facilitaría componentes compartidos en una interfaz más compleja. Next.js añadiría una fase de generación o servidor sin necesidad de renderizado remoto. TypeScript aportaría validación en compilación, especialmente al añadir más idiomas. [Vite](https://es.vite.dev/guide/static-deploy.html) sería una opción para ese cambio. Por ahora se evitan compilación, CDN y dependencias de ejecución externas.
- app.js controla vistas y sesión. content.js convierte acepciones en tarjetas con identificadores estables por lema y tarea. Para ampliar, conservar los identificadores antiguos y añadir un registro por idioma, clase de palabra y acepción con generadores propios. Las entradas personales aceptan también sustantivos, adjetivos o expresiones como pares libres.
- memory.js separa la cola de fsrs.js, distribución ESM de ts-fsrs 5.4.2 con licencia MIT adjunta, sin el mapa de fuentes. data.js usa [IndexedDB](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_APIs/Client-side_storage) con un registro transaccional v1 por navegador. El JSON contiene configuración, tarjetas, estados y respuestas. Se valida antes de confirmar la sustitución. La copia contiene texto personal en claro. No se envía al repositorio.
- Sin cuentas ni analítica. La síntesis del navegador puede utilizar servicios de voz externos. Preferir voces locales. El almacenamiento comparte origen con otras rutas de Pages. Evitar datos sensibles. El navegador puede purgarlo y la instalación de iOS puede tener almacenamiento independiente. Exportar antes de cambiar. Usar una pestaña de estudio a la vez, ya que el último guardado puede reemplazar cambios de otra.
- sw.js limita caché y peticiones a la ruta de la aplicación. Precarga al instalar, conserva la versión activa durante una sesión y renueva al cerrar pestañas. El audio depende del sistema. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) sirve el directorio desde el repositorio existente. No requiere secretos de despliegue.

## Pruebas y publicación

Desde el directorio wortzeit, con Node 22 o posterior, ejecutar `npm test`. Para probar la web, ejecutar `python3 -m http.server 8111` y abrir http://localhost:8111. Para el recorrido automatizado instalar Playwright de Python y Chromium, ejecutar `npm install --no-save --package-lock=false axe-core` y luego `python3 ui.py` con el servidor activo. Evitar subir node_modules.

Antes de publicar, leer main y comparar cambios dentro de wortzeit. Mantener el esquema v1 o añadir migración y prueba de copia antigua. Cambiar versión del paquete, pie de ajustes y clave de caché al cambiar recursos. Verificar tests, revisar diferencias y fusionar en main. Comprobar la ejecución de Pages, la URL pública y una sesión. Si hay regresión publicar una corrección con caché nueva manteniendo el lector de datos anterior.

## Registro · 27/12/2026

- 1.0.0. Primera entrega con 48 verbos, 509 tarjetas, diez modalidades, corrección escrita, audio del navegador, historial, copia JSON, temas y PWA.
- Corregido durante las pruebas el bloqueo de pulsaciones por un aviso de restauración.
- Pasaron cuatro pruebas Node, sesión de diez respuestas, diez modalidades con revelado, filtros de búsqueda, alta, cambio y borrado personal, exportación y restauración, ajuste oscuro y recarga offline con Chromium. Comprobados anchos 320, 375, 390, 768 y 1280 en inicio. Axe sin incidencias detectadas en inicio, primera pregunta, progreso y ajustes para las reglas A y AA ejecutadas. No equivale a certificar accesibilidad.

## Pendientes

- P1. Safari físico, instalación y aislamiento de datos, VoiceOver, teclado virtual y calidad de voz. Ampliar variantes válidas, desambiguar traducciones y revisar el banco con docente. El dictado ignora mayúsculas y puntuación final.
- P1. Se conserva la evaluación de cada tarjeta, pero la sesión se recalcula al reabrir. Evitar escrituras simultáneas y añadir prueba de migración antes de la siguiente versión.
- P2. Subir cobertura B1–C2, añadir seis personas y tiempos restantes, separar puntuación de práctica adelantada. Medir interferencias y calibración antes de entrenar pesos individuales.
- P3. Estudiar sincronización opcional y exportación incremental. Ahora el registro completo se escribe en cada valoración y la importación acepta hasta 25 MB.

