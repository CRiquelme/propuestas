# Diagnóstico Impeccable 1

**Rama:** `impeccable-1` desde `main` (`eaeb122`).  
**Superficies:** dashboard (`/`) y editor (`/proposals/1`).  
**Motor / skill:** Impeccable 0.1.30 / skill 4.11.0.

## Resumen del audit

| Dimensión | Puntaje / 4 | Evidencia |
|---|---:|---|
| Accesibilidad | 2 | El contraste medido del botón destructivo es 4.0:1, bajo el mínimo 4.5:1 para texto normal; los botones de quitar repiten su nombre. |
| Rendimiento | 3 | El detector no encontró patrones en las fuentes; no se midieron Core Web Vitals ni rendimiento de red. |
| Tema | 3 | Se usan tokens y existe tema oscuro; la tipografía y el tratamiento visual siguen siendo genéricos. |
| Adaptabilidad | 3 | No se detectó desbordamiento en 390×844; la barra lateral conserva 18rem y debe plegarse manualmente para ganar espacio. |
| Integridad de implementación | 3 | Semántica, tabla y estados de guardado son coherentes; el detector marcó dos advertencias visuales, una de ellas no aplicable. |
| **Total** | **14 / 20** | **Bueno; atender contraste y uso en pantallas estrechas.** |

No se encontraron problemas P0. Los escaneos de fuentes (`web/src/app/page.tsx`, `web/src/app/proposals/[proposalId]/page.tsx` y `web/src/features/proposals/components/`) no reportaron hallazgos. En las URLs, el dashboard no tuvo hallazgos a 1280×800 ni a 390×844; el editor reportó contraste bajo, tipografía Geist como aviso subjetivo y tarjetas anidadas. El contraste se confirmó en el botón “Eliminar propuesta”; la envoltura con borde de la tabla es necesaria para su desplazamiento horizontal, así que “tarjetas anidadas” es un falso positivo. No hubo medición de lector de pantalla, dispositivo móvil físico, ni métricas de rendimiento.

## Hallazgos priorizados

| Prioridad | Pantalla | Problema | Archivo probable | Corrección sugerida | Accesibilidad | Diff chico |
|---|---|---|---|---|---|---|
| **P1** | Editor | “Eliminar propuesta” mide 4.0:1 (`#e7000b` sobre `#fde6e7`), bajo WCAG 1.4.3 (4.5:1 para texto normal). | `web/src/components/ui/button.tsx`; token en `web/src/app/globals.css` | Oscurecer el texto o ajustar el fondo del estilo destructivo hasta alcanzar al menos 4.5:1. | Sí | Sí |
| **P2** | Editor | Cada fila expone un botón “Quitar ítem” con el mismo nombre accesible, por lo que navegar entre acciones no identifica cuál fila se quitará. | `web/src/features/proposals/components/items-table.tsx` | Añadir un nombre accesible contextual, por ejemplo “Quitar ítem: Revisión de propuesta”. | Sí | Sí |
| **P2** | Dashboard y editor | La barra lateral mantiene 18rem también en móvil; ocupa gran parte de la pantalla hasta que la persona la pliega. | `web/src/features/proposals/components/sidebar.tsx` | En anchos estrechos, iniciar plegada o convertir la lista en un panel móvil que se pueda abrir y cerrar. | No | No |
| **P2** | Dashboard | El mensaje “Crea una propuesta” parece un estado vacío aunque la barra lateral ya muestra propuestas guardadas. | `web/src/features/proposals/components/dashboard.tsx` | Cambiar el texto por “Selecciona una propuesta o crea una nueva”. | No | Sí |
| **P2** | Dashboard y editor | La lista lateral no permite buscar; al crecer, hay que recorrer todas las propuestas para localizar una por título o solicitante. | `web/src/features/proposals/components/sidebar.tsx` | Añadir búsqueda etiquetada que filtre por título y solicitante. | No | Sí |
| **P3** | Editor | “Total” en el pie de ítems puede confundirse con el “Total” del documento, que incluye IVA en una Factura. | `web/src/features/proposals/components/items-table.tsx` | Renombrar la fila a “Subtotal de trabajos” o “Total de ítems”. | No | Sí |

## Cinco correcciones recomendadas primero

1. Corregir el contraste del botón destructivo y verificarlo de nuevo con el detector.
2. Hacer que el nombre de cada botón “Quitar ítem” identifique su fila.
3. Aclarar el mensaje principal del dashboard cuando existen propuestas.
4. Adaptar el espacio de la barra lateral para pantallas estrechas.
5. Añadir búsqueda por título y solicitante a la lista lateral.

## Lo que ya funciona

El editor separa título, ítems y totales; los datos de solicitante están plegados al inicio. Los campos tienen etiquetas, la tabla comunica sus encabezados y el estado de guardado usa una región `aria-live`. Los resultados presentan totales con etiquetas visibles y el tema usa tokens.

## Notas de ejecución

- Se inspeccionó el dashboard y el editor en pestañas nuevas de Chrome; ambas se cerraron al terminar y se restauró la pestaña previa.
- El detector usó Chromium/Puppeteer a 1280×800 y 390×844, además de escaneos estáticos de las fuentes. El host de navegador del agente secundario no estaba disponible; la inspección visual del proceso principal sí se completó.
- La ruta de configuración/hook no se habilitó ni reparó. No se hicieron cambios de código de la aplicación.
- Se creó una propuesta temporal local para observar el editor con un ítem real; el estado quedó vacío al terminar la revisión.

## Plan de barra lateral móvil (paso 5, pendiente de implementación)

- **Corte:** usar el breakpoint existente de 768 px; `useIsMobile` considera móvil hasta 767 px.
- **Comportamiento:** en móvil, la lista queda cerrada inicialmente y se abre como panel lateral accesible; al elegir una propuesta, el panel se cierra. En escritorio se conserva la barra lateral expandida.
- **Componente:** migrar el contenedor personalizado a `SidebarProvider`, `Sidebar` y `SidebarTrigger` de shadcn, ya instalados; `Sidebar` ya usa el componente `Sheet` para el panel móvil.
- **Prueba:** Playwright a 390×844 comprobará el estado cerrado inicial, abrirá el panel, navegará a una propuesta y confirmará el cierre y que no haya desbordamiento horizontal.
- La implementación espera priorización/aprobación; este commit solo documenta el plan.
