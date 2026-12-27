# Wortzeit · 1.7.5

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
- P1. Se conserva la evaluación de cada tarjeta, pero la sesión se recalcula al reabrir. Evitar escrituras simultáneas y añadir prueba de migración antes de cada versión.
- P2. Subir cobertura B1–C2, ampliar modos y revisar variantes, separar puntuación de práctica adelantada. Medir interferencias y calibración antes de entrenar pesos individuales.
- P3. Estudiar sincronización opcional y exportación incremental. Ahora el registro completo se escribe en cada valoración y la importación acepta hasta 25 MB.


## 1.1.0 · 27/12/2026

El inicio ya es la primera tarjeta. Escribe y pulsa la flecha o Intro, comprueba la solución y valora el esfuerzo para guardar. Las filas de práctica libre inician un bloque directamente. Para ajustar el tipo, nivel y categoría elige Todos los ejercicios. La biblioteca permanece completa.

- Nuevo curso con entrada en B1.2. Al abrir una base o importar una copia anterior se actualiza una vez la preferencia del curso a B1.2. Se conservan objetivo, tema, tarjetas, estados FSRS y respuestas. A partir de entonces se respeta el selector de nivel. Los repasos vencidos siguen teniendo prioridad, aunque procedan de otros niveles.
- 79 entradas y 3556 tarjetas posibles, incluidas 2820 de conjugación y 50 de gramática. 905 tarjetas corresponden al itinerario B1.2. El volumen refleja combinaciones generadas, no 3556 frases distintas.
- forms.js contiene formas personales y composición de seis tiempos del indicativo. En stattfinden solo se practica la tercera persona. Los modales se conjugan aislados. Los ejercicios de régimen piden distinguir el caso. Las tarjetas conservan la clave de las tres formas anteriores.
- grammar.js reúne explicaciones propias de los 23 capítulos, con intervalos de páginas y tareas. La práctica libre por tema abre también las ampliaciones de ese tema. Los tramos son orientativos y no constituyen una certificación. No hay revisión docente independiente.
- Nuevo diseño con DM Sans y Fraunces servidas localmente con licencia OFL. Respeta la preferencia de movimiento reducido. La caché 1.1.0 incluye fuentes, gramática y conjugador.
- Seis pruebas Node. El recorrido Chromium incluye 12 modalidades, cambio de nivel, gramática, consulta de paradigmas, copia y uso sin conexión. Siguen pendientes Safari físico, VoiceOver y comprobación auditiva.
- Migración local comprobada en Chromium desde 1.0.0 con una respuesta ya guardada y cambio de caché al cerrar y reabrir.

## 1.2.0 · 27/12/2026

- Hoy prioriza repasos y reserva aproximadamente tres de cada diez tarjetas nuevas para niveles previos. Cada tarjeta indica su nivel. En Todos los ejercicios puedes limitar la práctica al nivel elegido.
- Buscador de gramática por tema o ejemplo y soluciones en la guía.
- Ajustes para pantallas pequeñas, teclado y controles táctiles. Nueve pruebas Node y recorrido actualizado en Chromium. Pendiente comprobar el teclado nativo de iOS.

## 1.3.0 · 27/12/2026

- El menú de la esquina superior derecha sustituye la barra inferior. Permite cerrar con Escape, tocando fuera o al seleccionar un destino. Se conserva el selector B1.2.
- Gramática presenta 23 esquemas y 69 ampliaciones con ejemplos traducidos. El buscador incluye las excepciones. Las páginas se conservan solo como metadatos de procedencia.
- lexicon.js añade 54 entradas. Se identifica cada acepción por separado y se conserva la clave anterior cuando ya existía. No cambiar estos identificadores al editar el texto.
- contrasts.js incorpora una regla por ejercicio. pairs.js reúne 28 contrastes en ambas direcciones y genera tareas de escritura a partir de las ampliaciones. El total de 6266 tarjetas incluye 4764 formas de indicativo, 119 tareas de gramática, 202 frases completas y 56 contrastes. Hay 133 fichas y 14 modalidades.
- En la escritura se compara con una frase modelo. Se permite confirmar una variante adecuada y pedir una pista. Aceptar una variante entra como autoevaluación. Una respuesta correcta asistida puntúa como difícil y queda fuera de los aciertos independientes. No hay un modelo de traducción libre ni corrección sintáctica exhaustiva.
- Progreso muestra refuerzo, práctica de puntos débiles y recuerdo en otra fecha. La sesión terminada permite volver a intentar sus fallos. El paso de nivel siempre es voluntario.
- Pruebas con Node y Chromium según las instrucciones anteriores. Ejecutar también python3 mobile_test.py para verificar el menú, esquemas, frases, pistas, acepciones y caché sin red. Servir únicamente el directorio de la aplicación. La estructura de datos v1 admite el campo opcional hinted en cada respuesta.
- Pendiente de seguimiento con estudiantes, revisión lingüística independiente, Safari y VoiceOver en dispositivo físico. En verbos polisémicos se practica un paradigma de referencia por acepción. Los usos regionales y algunas alternativas admitidas requieren ampliar la corrección.

## 1.4.0 · 27/12/2026

[Explorar 90 días simulados](https://juancpa99.github.io/pastelitos/wortzeit/?demo=90#progreso)

- Biblioteca abre por niveles y tarjetas personales. Solo se muestra un grupo a la vez. Búsqueda directa y páginas de cinco fichas. La guía reúne los 23 temas en seis bloques.
- Progreso separa errores pendientes de fallos históricos. Un acierto posterior cierra el pendiente y conserva sus fallos. El historial permite buscar, filtrar por ejercicio y estado, y practicar la selección. Se presentan cinco tarjetas y hasta tres intentos por página desplegada.
- La demo usa exclusivamente datos sintéticos en memoria, cambia las fechas para presentar los últimos 90 días y se reinicia al recargar. No carga el módulo de almacenamiento ni ofrece importar o exportar datos. El sitio habitual conserva IndexedDB y las claves de 1.3.
- Para reproducir la prueba se usa Node 22 o superior. simulate.mjs genera una copia sintética mediante dailyPlan y FSRS. Ejecutar node replay.mjs > demo-data.js para reconstruir el registro compacto si cambia el banco de tarjetas. No sustituirlo por datos personales. Ejecutar python3 stress_test.py con los mismos requisitos de ui.py.
- Perfil de referencia con 20 intentos diarios y 45 fichas personales. Con 1800 respuestas hubo 429 fallos en 120 tarjetas y cinco pendientes. En Chromium a 390 × 844, el alto inicial de Biblioteca pasó de 15 399 a 841 px, Progreso de 80 181 a 1265 px y Gramática de 1730 a 759 px. Medidas del contenido sin desplegar. La simulación prueba navegación y almacenamiento, no eficacia pedagógica.

## 1.5.0 · 27/12/2026

- Una valoración por día local activa la racha. Dos días completos de descanso quedan cubiertos por racha. El tercero rompe la cadena. Los descansos no aumentan el contador.
- Primera apertura móvil con instrucciones de instalación. Reinicio local con confirmación en Ajustes o mediante #reiniciar. Se borran también las tarjetas propias y la suscripción de esa instalación. La demo queda aislada.
- Dos fallos de primer intento en fechas diferentes marcan una recurrencia. Dos primeros aciertos posteriores sin ayuda, en días distintos, la resuelven. La cola conserva los vencimientos FSRS y reserva hasta una tarea de refuerzo y otra de transferencia entre las nuevas cuando hay formatos disponibles. Son reglas de producto por evaluar con uso longitudinal.
- Avisos opcionales mediante el proyecto Vercel wortzeit-push. Se despliega desde el directorio hermano del mismo nombre. Requiere Blob privado, BLOB_READ_WRITE_TOKEN, VAPID_PRIVATE_KEY, VAPID_PUBLIC_KEY y CRON_SECRET. El cron se ejecuta una vez al día a partir de las 19 UTC. Hasta 100 suscripciones. El servidor conserva la suscripción, última fecha de actividad comunicada, último aviso y hora de prueba. Desactivar elimina la entrada. La baja en el navegador se depura al recibir 404 o 410 del proveedor. El teléfono debe sincronizar por Internet antes del envío para omitir el aviso. El día del aviso sigue Madrid incluso al viajar.
- Pruebas adicionales mediante node --test ../wortzeit-push/test.js y python3 habits_test.py. Esta última simula suscripción, entrega y presentación. En iPhone, abrir desde inicio, activar Aviso diario y usar Probar aviso. Queda por verificar en hardware la recepción real y el ciclo programado.

## 1.6.0 · 27/12/2026

- A dos bandas permite elegir entre dos formas en contexto mediante gesto horizontal, flechas de teclado o botones. Las opciones se barajan, con explicaciones y ejemplos al responder. Comparte las 56 tarjetas de contraste con sus identificadores y sus repasos anteriores.
- «No lo sé» mueve la carta a la izquierda y muestra la solución. El fallo se registra al confirmar. Se respeta la preferencia del sistema para reducir el movimiento.
- Recorrido adicional con python3 swipe_test.py en Chromium con eventos táctiles simulados.

## 1.6.1 · 27/12/2026

La primera tarjeta de A dos bandas se balancea una vez y las flechas acompañan el movimiento. Tocar interrumpe la indicación. La tarjeta original sale antes de mostrar la solución. Se omiten ambos movimientos si el sistema solicita reducir animaciones.

## 1.7.0 · 27/12/2026

- Inicio agrupa por acción y conserva cuatro accesos rápidos. «Elegir entre dos» abre A dos bandas. Biblioteca reúne las fichas y la guía de gramática. Todos los ejercicios muestra los 14 formatos y filtra las categorías compatibles.
- Revisión del español en las 23 lecciones, 69 ampliaciones, 28 pares de contraste y cuatro actividades avanzadas. La comparación empieza con la respuesta de la tarjeta y destaca la palabra que cambia. Las fichas dejan de añadir lecciones genéricas por tipo de verbo.
- Los identificadores, las respuestas esperadas y el historial de repaso se conservan. Se simplifica Acerca de.
- Ensayo móvil con python3 navigation_test.py. Comprueba los accesos, la búsqueda de teoría, los filtros sin resultados y el texto de Ajustes. Queda por evaluar la comprensión con alumnos.
- Referencias de revisión: [W3C, títulos y etiquetas](https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels), [IDS, posición verbal](https://grammis.ids-mannheim.de/terms/view/542) y [IDS, bitten](https://grammis.ids-mannheim.de/verbs/view/400415/1).

## 1.7.1 · Voz alemana

Ajustes permite escuchar una muestra y escoger la voz y la velocidad para todas las actividades. La selección automática ordena las voces alemanas según las etiquetas de calidad del sistema y prioriza las instaladas. La velocidad inicial es la normal del sintetizador. Las voces en línea pueden transmitir la frase a su proveedor. Si una falla, se intenta una voz instalada. Las preferencias de audio se guardan en este dispositivo, fuera de las copias de progreso, y se eliminan al reiniciar. La lista depende del navegador.

Pruebas con python3 speech_test.py y el servidor local del puerto 8111. La síntesis se simula para verificar selección, velocidad, recarga, dictado, pérdida de conexión y reinicio. La comparación auditiva se realiza con Probar voz en el dispositivo.

## 1.7.2 · Bienvenida y avisos

- La app instalada pregunta el nombre al entrar en Hoy. Se puede omitir, editar o vaciar desde Ajustes. Se guarda en localStorage y Cache Storage para que el worker lo lea sin conexión. El borrado local elimina ambos. El nombre no se envía al servidor ni viaja en la copia de progreso.
- Un saludo automático por instalación al activar los avisos o al abrir la app actualizada con avisos activos. La prueba manual sigue disponible. El aviso diario mantiene la comprobación de actividad y rota diez mensajes por fecha.
- Margen adicional en iOS instalado e instrucciones de instalación desde Chrome.
- welcome_test.py simula una instalación con avisos activos, el envío y la presentación. La entrega y el desenfoque de la barra del sistema requieren comprobación en iPhone.

## 1.7.3 · Icono y título de los avisos

- El pájaro conserva su disco amarillo dentro de un cuadrado oscuro opaco. Icono de Apple de 180 px y del manifiesto y avisos de 512 px. Ambos se guardan para uso sin conexión. El diseño interior no cambia.
- El título contiene el saludo. iOS añade el nombre de la app como remitente. El sistema decide cómo representa el icono instalado y puede conservar el anterior.

## 1.7.4 · Permiso de notificaciones

- Al abrir Hoy en la app instalada con conexión, tras la pregunta del nombre, se ofrece activar el aviso una vez si falta la suscripción. El permiso se solicita al tocar el botón. Si ya está bloqueado, se explica cómo cambiarlo. La demo y la web en pestaña quedan fuera.
- prompt_test.py cubre aceptación, aplazamiento, permiso bloqueado y suscripción previa con transporte y permisos simulados.

## 1.7.5 · Pájaro amarillo

- Silueta amarilla sobre fondo oscuro opaco en instalación, favicon y notificaciones. El símbolo interior conserva sus colores originales. Se renuevan las URL del icono sin cambiar la identidad de la aplicación ni el almacenamiento de progreso.
- Comprobación en iPhone pendiente. El dispositivo puede conservar el icono que guardó al instalar.
