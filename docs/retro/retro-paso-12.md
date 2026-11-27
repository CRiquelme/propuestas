# Retro del Paso 12 (27 de noviembre de 2026)

Alcance: tareas 008 (estructura y candados), 009 (Zustand en editor y autoguardado), 010 (selección y workspace) y cierre 011. Todo en la rama paso-12, desde origin/main 0a5a385.

## Qué demoró

- El revisor independiente consumió unos 40 minutos en una de las pasadas: levantar la app, esperar health, recorrer dos viewports y comparar contra una línea base de origin/main en otros puertos.
- En una revisión el revisor pidió aprobación para leer .env. Se rechazó la solicitud; se siguió solo con .env.example y con la configuración pública, sin abrir secretos. Esa espera de autorización se sumó al tiempo.
- Playwright no corre de forma nativa en Ubuntu 20.04: hubo que usar la imagen de contenedor del proyecto y mantener dos instancias (main y paso-12) simultáneas para comparar.
- Los check completos y los pre-push con timeout 295 s se cortaron más de una vez; hubo que limpiar contenedores y reintentar con logs sufijados (-2, -3), sin sobrescribir logs verdes.
- La primera revisión de la 010 salió OBSERVADA por la carrera de añadir y quitar ítem; hubo que arreglar, volver a correr el check y relanzar el revisor con contexto nuevo.
- Parte del tiempo se fue en scripts temporales con supuestos equivocados (roles de Radix, montaje del editor, barra lateral móvil), no en defectos de la app.

## Qué falló

- Regresión de la 009: al cambiar de propuesta antes de que terminara el guardado, createSaveController descartaba onSaved por loadedKey, así que el caché de React Query (detalle y lista) no se actualizaba aunque el servidor sí guardó. La vista quedaba obsoleta hasta recargar. Corregido en la 010: onSaved se llama siempre que el guardado termina bien y solo se descarta por revisión o cambio de propuesta el markSaved del borrador. Cubierto por test unitario y por recorrido en navegador.
- Advertencia de React: use-autosave llamaba a useEditorStore.getState().load dentro de un inicializador de useState, durante el render. Consola: Cannot update a component (ProposalEditor) while rendering a different component. Corregido en la 010 moviendo la carga a loadEditorDraft, invocada desde el hook del workspace antes de montar el editor, sin useEffect. Hay test de no carga durante el render.
- Detalle heredado de main: añadir ítem, escribir y quitarlo de inmediato dejaba un PATCH en cola con el id borrado y un 404 transitorio. Corregido en la 010 con removeDraftItem y filtrado de ids borrados en createSaveController; test y comprobación de red sin PATCH del id eliminado.
- El primer informe de la 010 quedó OBSERVADA y el push de ese informe agotó el timeout y necesitó reintento. Nada de esto quedó sin cerrar.

## Qué funcionó

- La división por features y los candados automáticos (structure.test.ts, ESLint, max-lines, sin useEffect ni eslint-disable) sostuvieron el refactor sin tocar los 19 E2E existentes.
- Zustand concentró el borrador, las tarifas y el estado de guardado; React Query sigue dueño de los datos del servidor. La clave por id del editor evitó mezclar borradores entre propuestas.
- El debounce de 300 ms con SerializedSaveQueue agrupó dos ediciones en un solo PATCH; la validación única del valor hora, el reintento y el descarte de respuestas viejas por revisión se mantuvieron.
- El workspace pasó a solo pintar: selección, doble clic, recarga, borrado, cierre de sesión y modo prueba sin sesión recorridos a 1280x800 y 390x844 con capturas.
- Comparación contra origin/main: textos 5/5 iguales y 0 píxeles distintos en editor, prueba y móvil; el estado con indicador de carga se comparó por texto.
- Los tres informes de revisión (008, 009, 010) quedaron APROBADO, con hallazgos reproducibles y evidencia ignorada por git.
- gitleaks pasó en commits y pushes; nunca se versionó un .env real, solo ejemplos.

## Reglas que conviene agregar como chequeos automáticos

- Regresión de caché como test obligatorio: editar la propuesta B, cambiar a A antes de que responda el guardado y asertar que detalle y lista de React Query muestran el valor guardado. El caso ya existe; debe correrse siempre en check y CI.
- Candado estático para stores en render: regla ESLint (no-restricted-syntax o equivalente) que prohíba getState().load y cualquier acción del store dentro de inicializadores de useState y del cuerpo del render. Hoy solo lo cubre un test puntual.
- Test de carrera de ítems: añadir, escribir y quitar de inmediato debe fallar si aparece un PATCH con el id eliminado, una respuesta 4xx o un estado final distinto de Guardado.
- Candado de limpieza de excepciones: fallar el check si reaparece temporalComponentExceptions o TEMPORAL en eslint.config.mjs o AGENTS.md.
- Verificar en el check que un refactor puro no tocó los E2E: git diff --stat origin/main -- web/e2e debe salir vacío, como paso de script y no como nota en prosa.
- Secretos: gitleaks ya es automático; añadir aserción previa al push de que git ls-files no incluye .env real, solo .env.example y api/.env.example.
- Evitar sobrescribir logs verdes: el script de check y push debe elegir sufijos -2, -3 automáticamente cuando el log base ya está en verde.
- Puerta de cierre: fallar si no existe docs/reviews/<rama>.md con veredicto APROBADO antes de habilitar el merge.
