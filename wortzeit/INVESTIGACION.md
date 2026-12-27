# Aprender a producir formas verbales en alemán

Revisión documental del 27 de diciembre de 2026. Las fuentes enlazadas describen funciones. No son pruebas comparativas de eficacia ni una auditoría de las aplicaciones instaladas. La última columna expresa decisiones e hipótesis para Wortzeit. Cuando la fuente solo describe el comportamiento, la fórmula y la arquitectura quedan sin verificar.

## Comparativa

| Producto y fuente | Mecanismo documentado | Aplicación y límite |
|---|---|---|
| [Anki](https://docs.ankiweb.net/manual/deck-options?highlight=FSRS) | FSRS configurable por retención. El [núcleo](https://github.com/ankitects/anki/blob/main/pylib/README.md) combina una capa Python con Rust. | Conservar el estado individual y reducir ajustes iniciales. A mayor retención exigida, puede aumentar la carga. |
| [Quizlet](https://help.quizlet.com/hc/es/articles/360030990531-C%C3%B3mo-estudiar-con-el-modo-Escribir) | Escribir y volver a practicar las respuestas incorrectas. Corrección avanzada en algunos planes. | Recuperar solo fallos pendientes. Una comparación literal puede penalizar sinónimos. |
| [Memrise](https://www.memrise.com/about) | Intervalos crecientes y vídeos de hablantes nativos. | Introducir audio contextual. La síntesis no reproduce toda la diversidad de acentos. |
| [Mochi](https://mochi.cards/?trk=public_post_share-update_update-text) | Tarjetas y notas Markdown, trabajo local, sincronización y síntesis de voz. | Guardar tras cada respuesta. Separar copia manual de sincronización, que requeriría resolver conflictos. |
| [Brainscape](https://www.brainscape.com/academy/how-to-use-brainscape-to-learn-a-language/) | Escala de confianza de 1 a 5 y frecuencia adaptada. | Pedir una valoración tras la recuperación. La sensación de facilidad puede sobreestimar el dominio. |
| [RemNote](https://help.remnote.com/en/articles/9124137-the-fsrs-spaced-repetition-algorithm) | Permite asignar FSRS a grupos de tarjetas y utilizar el historial para optimizarlo. | Evitar ajustar parámetros con pocos datos. Monitorizar por formato. |
| [Lingvist](https://lingvist.com/help/where-do-i-start/) | Priorización por frecuencia léxica y mayor repetición de palabras con errores. | Favorecer errores recientes entre tarjetas vencidas. La frecuencia general no indica si se domina una construcción. |
| [Drops](https://support.languagedrops.com/hc/en-us/articles/19334419328275-Dojo-Feature-What-is-it-and-How-to-Review-Words) | Dojo activa repasos tras aprender 14 palabras y puede indicar que no hay pendientes. | Mostrar una cola vacía y mantener práctica voluntaria. Evitar bloquear la práctica inicial. |
| [Duolingo](https://blog.duolingo.com/es/inteligencia-artificial-duolingo/) | Birdbrain participa en seleccionar ejercicios para el nivel del alumno. | Distinguir dificultad de la tarea y memoria de una respuesta. No se presupone que Birdbrain sea un SRS ni que siga siendo el único modelo. |
| [Clozemaster](https://docs.clozemaster.com/article/103-how-do-points-work) | Frases, opciones o escritura y puntos según modalidad, ayuda y progreso. | Usar huecos y producción. No sumar puntos que equiparen reconocer y producir. |
| [ReWord](https://reword.app/en/de) | Repetición espaciada, listas propias y estadísticas en el producto de alemán. | Ofrecer fichas personales. Evitar confundir tamaño de colección con competencia. |
| [Knowt](https://help.knowt.com/en/articles/10714645-how-do-i-use-spaced-repetition-mode) | Cuota de nuevas, intervalos configurables para cuatro valoraciones, formatos y audio. | Simplificar a un objetivo de respuestas. La cuota no debe borrar vencimientos. |
| [Seedlang](https://seedlang.com/) | Vídeos, producción oral y gramática integrada. | Combinar forma y significado. El MVP permite imitar una voz, sin puntuar pronunciación. |

## Evidencia y elección

[Kim y Webb, 2022](https://onlinelibrary.wiley.com/doi/abs/10.1111/lang.12479) sintetizan la práctica distribuida en segundas lenguas. Una [revisión posterior](https://diposit.ub.edu/dspace/bitstream/2445/209828/1/260937.pdf#page=5) resume 48 experimentos y un efecto medio a grande frente a práctica concentrada. [Rowland, 2014](https://pubmed.ncbi.nlm.nih.gov/25150680/) encuentra una ventaja mayor de las pruebas iniciales de evocación que de reconocimiento frente al reestudio. Son medias de estudios heterogéneos. No determinan el intervalo óptimo de una persona ni prueban superioridad de un producto. Se propone medir acierto sin pistas a 7 y 30 días por formato, tiempo por acierto diferido y abandono. Aún no hay resultados de usuarios.

| Alternativa | Actualización | Razón de decisión |
|---|---|---|
| [Leitner](https://subjectguides.york.ac.uk/study-revision/leitner-system?site=2) | Acierto sube de caja y fallo devuelve a la primera. Cada caja tiene frecuencia propia. | Fácil de explicar y aplicar en papel. Su versión básica no estima la probabilidad actual tras ausencias. |
| [SM-2](https://www-beta.supermemo.com/archives1990-2015/english/ol/sm2) | Notas de 0 a 5, factor de facilidad por ítem y primeros intervalos de 1 y 6 días tras éxitos. Posteriormente multiplica el intervalo por la facilidad. | Baseline reproducible, pero no ofrece directamente un objetivo probabilístico de recuerdo. |
| [FSRS](https://github.com/open-spaced-repetition/r-fsrs/blob/master/README.md) | Dificultad, estabilidad y recuperabilidad. El tiempo desde el repaso reduce la probabilidad estimada. La estabilidad expresa el tiempo hasta el 90 % de recuerdo. | El objetivo de retención y la gestión de retrasos encajan con el encargo. Usamos [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs/blob/main/README.md) con parámetros de fábrica, objetivo 0,90 y sin aleatorizar intervalos. |

La cola es una decisión independiente del algoritmo. Primero entran vencidas, priorizando bajo recuerdo y descontando 0,03 por error en las últimas 100 respuestas. Después entran nuevas, alternando formatos y retrasando los últimos cinco lemas. Se separan las hermanas dentro de cada bloque siempre que hay alternativas. Es una heurística, no un modelo validado de interferencia. Si el usuario escribe otra forma conocida, se señala la posible confusión. Se registra el tipo de error. Todavía no se estiman parámetros por pareja de verbos.

El fallo se confirma al avanzar. Mucho esfuerzo equivale a Hard, normal a Good y poco a Easy. Una variante aceptada cuenta como Good. El objetivo inicial de 10 respuestas es modificable. Los ejercicios libres también cambian el calendario. La tasa de aciertos incluye autoevaluaciones, por lo que no equivale a una puntuación certificada.

## Lectura del libro

José Manuel Pineda Benedicto, *Verbos alemanes*, Espasa, edición electrónica de julio de 2019, ISBN 978-84-670-5722-5, según los créditos de la página 197. Documento escaneado, OCR de localización sobre 197 páginas y comprobación visual selectiva. El OCR confunde, entre otros, ü, ß y columnas. No se importaron automáticamente tablas ni frases. El índice ocupa las páginas 7–11.

| Páginas | Contenido identificado | Decisión didáctica |
|---|---|---|
| 15–44 | Posición verbal, clasificación morfológica, sintáctica y semántica, infinitivo con o sin zu y participios. | Un verbo puede tener varias etiquetas. Contrastar gelernt, angerufen, verstanden y studiert. [Contraste gramatical IDS](https://grammis.ids-mannheim.de/kontrastive-grammatik/3823). |
| Bloque de indicativo hasta la p. 60 | Präsens, Präteritum, Perfekt, Plusquamperfekt, Futur I y II. Alternancias vocálicas y auxiliar. | En la versión inicial se recuperan las tres primeras formas en tercera persona singular. En *fahren* se enseña la acepción de desplazamiento. |
| 61–83 | Imperativo, Konjunktiv I y II, estilo indirecto, hipótesis y pasiva. | Pendientes ejercicios de transformación con contexto y restricciones de voz. |
| 84–100 | Rección por caso y por preposición. En 92–93 se contraponen an y auf con distintos casos. | *Er besteht auf einer Erklärung* frente a *Anna wartet auf den Bus*. El hueco pide la preposición y la corrección indica el caso. |
| 101–127 | Modales, construcciones con infinitivo, reflexivos y recíprocos. | Mantener el pronombre y explicar el doble infinitivo modal. Distinguir el uso aislado del modal de su uso con otro verbo. |
| 128–153 | Prefijación, separabilidad, ampliación léxica, nominalización y uso adjetivo. | *Leo ruft seine Oma an* exige dos fragmentos en orden. Los prefijos ambiguos requieren modelar la acepción. |
| 154–180 | Paradigmas regulares, irregulares, modales y auxiliares. Ejemplos de control en 161, 166 y 169. | Contrastar cambio vocálico, formas mixtas como kennen y auxiliares sein, haben y werden. Los seis modales están representados. |
| 181–196 | Irregulares por alfabeto y por patrones, construcciones de infinitivo y verbos de sonido. | Usar las formas principales como control y ampliar después por familias. |

El [inventario Goethe A1](https://www.goethe.de/pro/relaunch/prf/de/A1_SD1_Wortliste_02.pdf#page=9) acredita la presencia léxica de 37 entradas del mazo. Las 24 asignadas a A1 aparecen allí, además de las 12 de A2 distintas de denken y sich kümmern de B1. Un infinitivo documentado en A1 no implica que su Perfekt o su régimen deban dominarse en A1. Los niveles de práctica son propuestas editoriales, no equivalencias oficiales MCER. El piloto distribuye 24, 13, 5, 3, 2 y 1 entradas de A1 a C2. No permite evaluar un nivel completo.

## Prioridades

1. Recuperar una respuesta, dar corrección inmediata, graduar esfuerzo y conservar calendario. La portada debe funcionar sin configurar cuenta.
2. Consultar formas, alternar idiomas, ver errores, gestionar fichas personales, instalar y restaurar el progreso.
3. Ampliar personas y tiempos con revisión lingüística independiente. Priorizar contrastes dativo/acusativo y separabilidad en subordinadas antes de aumentar la gamificación.
4. Validar con usuarios la carga y retención, incorporar grabaciones con licencia y evaluar sincronización voluntaria.


## Aplicación de la revisión en 1.1.0

El bloque anterior describe el piloto 1.0. El catálogo actual añade formas personales, rección y ejercicios por capítulo. B1.2 es el punto de entrada elegido por el usuario. No se atribuye al libro esa gradación. Se incluyen niveles de repaso y ampliación en la biblioteca, independientemente de la cola diaria.

| Nivel orientativo | Entradas | Tarjetas posibles |
|---|---:|---:|
| A1 | 24 | 1046 |
| A2 | 13 | 583 |
| B1 | 7 | 326 |
| B1.2 | 20 | 905 |
| B2 | 6 | 279 |
| C1 | 5 | 233 |
| C2 | 4 | 184 |

La cantidad de combinaciones de tiempo y persona aumenta la cobertura formal. Sigue haciendo falta diversidad contextual, especialmente en C1 y C2. No se extrapola la etiqueta léxica de un infinitivo a la dificultad oficial de cada pregunta. La práctica por tema es abierta. El generador diario filtra las formas nuevas por etapa y reserva Futur II para niveles posteriores a B1.2. Se conservan las tarjetas ya programadas.

En el capítulo 14 se trabaja la elección del verbo funcional a partir de la colocación. En 15 y 16 se contrasta la posición con el cambio de sentido asociado a la separabilidad. En 20 y 21 se enlazan formas principales y familias vocálicas. En 22 y 23 se practica la elección de construcción y de verbo según el contexto. El mapa completo de reglas, ejercicios y páginas está en [grammar.js](grammar.js). Las explicaciones resumen puntos seleccionados. No son una transcripción ni una cobertura exhaustiva de todas las excepciones.

## Mezcla acumulativa en 1.2

El 30 % de refuerzo es una hipótesis de diseño. FSRS determina qué repasos vencen. La mezcla se aplica después a las plazas nuevas, rotando entre las etapas inferiores disponibles. En B1.2, con diez plazas nuevas, se introducen siete tarjetas de B1.2 y una de B1, A2 y A1 respectivamente. La etiqueta corresponde a la entrada o tema. Un verbo básico puede aparecer en una construcción más avanzada. Para evaluar la proporción conviene contrastar la precisión diferida por nivel y tipo de ejercicio con la carga de repasos pendientes.

## Ampliación y evaluación en 1.3

Las ampliaciones conectan lectura, completado y producción. Los ejemplos se han redactado para la app. Se han tomado como referencia los temas del libro y su inventario de formas irregulares. El catálogo también incluye verbos de contraste y otras acepciones para desambiguar. Las referencias de origen quedan fuera de las explicaciones. Se ha cotejado una selección de fenómenos con el Leibniz-Institut für Deutsche Sprache, en particular [infinitivo sustitutivo](https://grammis.ids-mannheim.de/systematische-grammatik/1615), [participio](https://grammis.ids-mannheim.de/kontrastive-grammatik/3823), [imperativo](https://grammis.ids-mannheim.de/terminologie/104), [pasiva](https://grammis.ids-mannheim.de/sgt/2237), [hängen](https://grammis.ids-mannheim.de/verbs/view/400552/) y [bewegen](https://grammis.ids-mannheim.de/verbs/view/400407). No hay revisión externa del banco completo.

| Tramo didáctico | Fichas | Tarjetas generadas |
|---|---:|---:|
| A1 | 29 | 1302 |
| A2 | 23 | 1076 |
| B1 | 17 | 811 |
| B1.2 | 34 | 1615 |
| B2 | 14 | 688 |
| C1 | 10 | 495 |
| C2 | 6 | 279 |

### Decisiones que se deben validar

FSRS mantiene la programación individual. La selección de material nuevo se ajusta tras diez respuestas usando hasta las últimas 30 elegibles dentro de las 60 recientes. Los intentos más recientes pesan más. Con al menos cuatro intentos en niveles previos, su tasa ponderada pesa un 65 % y la general un 35 %. Por debajo del 12 % de errores se reservan dos plazas de cada diez para refuerzo. A partir del 12 %, 28 % y 45 % se reservan respectivamente tres, cuatro y cinco. El reparto depende de la disponibilidad. El dictado se puede repasar desde Progreso para evitar que la sesión diaria exija sonido.

El recuerdo diferido conserva el primer intento de la última fecha posterior a la introducción de cada tarjeta. El cambio de día se determina con la fecha local. No implica necesariamente que hayan transcurrido 24 horas. Se excluyen del numerador los aciertos con pista. La recomendación voluntaria usa al menos 30 tarjetas, 85 % de aciertos, tres fechas, cuatro modalidades acertadas y tres frases correctas. Estos umbrales son hipótesis, sin equivalencia certificada con el MCER. Una prueba longitudinal debería controlar demoras, carga de repasos y dificultad de cada ejercicio antes de atribuir efectos a la mezcla.
