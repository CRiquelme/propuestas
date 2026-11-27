# Revisión independiente — Cierre del Paso 12 (tarea 011)

Revisor con contexto nuevo: no escribí este código. Revisión hecha íntegramente en WSL Ubuntu-20.04 sobre `/home/carlos/code/propuestas`; no se leyó ni modificó `D:\proyectos\propuestas`. Tampoco se leyó ni abrió `.env` ni ningún archivo de secretos.

- HEAD revisado: `d34f29c8ec78331c232fe760ca1843f156ad6349` (`docs: retro del paso 12`).
- `origin/main`: `0a5a385c6210d13e941d3e9ea19115e556beb5ea`; `git merge-base origin/main HEAD` = `0a5a385c6210d13e941d3e9ea19115e556beb5ea`.
- Instrucción: `docs/tareas/011-cierre-paso-12.md`. Skill cargada: `.agents/skills/revisar/SKILL.md`.
- Retro del paso presente y commiteada en `d34f29c`: `docs/retro/retro-paso-12.md`.
- App levantada con `docker compose up -d --build`; `http://localhost:8000/api/health` devolvió `{"status":"ok"}` y `http://localhost:3000/` respondió 200.
- Línea base: worktree `git worktree add --detach /tmp/propuestas-cierre-main origin/main`, servicio `propuestas-main` con API en `http://localhost:8001` y web en `http://localhost:3001`; health y web también 200.
- Recorrido con Playwright 1.65.1 del proyecto, desde la imagen `mcr.microsoft.com/playwright:v1.65.1-noble`, a 1280×800 y 390×844, en `/` con sesión creada por UI y en `/prueba` sin sesión.
- No se editaron código, tests E2E ni commits. Solo se crearon scripts y capturas temporales en `web/test-results/` (ignorado por git); `git status --short` sigue mostrando únicamente los cinco `docs/tareas/*.md` sin seguimiento.

## Criterios de la tarea

| Criterio | Resultado | Evidencia |
| --- | --- | --- |
| 1. Retro del Paso 12 en `docs/retro/retro-paso-12.md` | Cumplido | Archivo presente, con qué demoró, qué falló, qué funcionó y reglas automáticas; commit `d34f29c`. |
| 2. Revisión de TODA la app, no solo lo del Paso 12 | Cumplido | El recorrido cubre autenticación, sesión, listado, creación, edición, guardado, selección, ítems, borrado, logout y `/prueba`; no se limitó a los cambios de la rama. |
| 3. Navegador a 1280×800 y 390×844 | Cumplido | `web/test-results/review-cierre-results.json`: checks `1280-01`…`1280-29`, `390-01`…`390-29`, `T1280-01`…`T1280-05` y `T390-01`…`T390-05`, todos `ok: true`. |
| 4. Comparar con `origin/main` | Cumplido | `http://localhost:3001` contra `http://localhost:8001`, 10 estados comparados en `web/test-results/review-cierre-compare.json`; textos 10/10 idénticos. Detalle de píxeles más abajo. |
| 5. Login | Cumplido | `1280-01`…`1280-05` y `390-01`…`390-05`: redirección desde `/`, error con contraseña incorrecta y registro por UI dejando sesión. Capturas `01`, `03`, `04`. |
| 6. Sesión | Cumplido | `1280-06` y `390-06`: la sesión persiste tras recargar. Captura `05`. |
| 7. Listar | Cumplido | `1280-07` y `390-07`: listado vacío con mensaje y sin propuestas. Captura `06`. |
| 8. Recordar la última al recargar | Cumplido | `1280-09` y `390-09`: tras crear A y recargar se abre `Propuesta A final`. Captura `10`. |
| 9. Crear, incluido doble clic rápido | Cumplido | `1280-08`/`390-08`: una sola POST; `1280-12`/`390-12`: doble clic → una sola POST y una sola propuesta `Nueva propuesta`. Capturas `07`, `12`. |
| 10. Editar y autoguardado | Cumplido | `1280-11`, `1280-13`, `1280-14` y equivalentes 390: dos ediciones seguidas → un PATCH, cabecera e ítem editados con estado `Guardado` y costo `50.000`. Captura `14`. |
| 11. Valor hora inválido, reanudación y reintento | Cumplido | `1280-15`…`1280-18` y `390-15`…`390-18`: sin PATCH mientras el valor es inválido, mensaje `El valor hora debe ser un entero positivo antes de guardar.`, reanuda al corregir, conserva el texto tras un 500 forzado y `Reintentar` guarda. Capturas `15`, `16`, `17`. |
| 12. Cambiar de propuesta | Cumplido | `1280-21`…`1280-24` y `390-21`…`390-24`: caché actualizada sin recarga, vuelta a B con título guardado, A sin borradores de B y cambio tras guardado sin mezclar estados. Capturas `21`, `22`, `24`. |
| 13. Añadir, escribir y quitar un ítem de inmediato | Cumplido | `1280-25` y `390-25`: 0 errores HTTP, 0 PATCH con el id eliminado, 0 alerts y estado final `Guardado`. Captura `25`. |
| 14. Eliminar y volver al estado vacío | Cumplido | `1280-26`/`390-26`: `Cancelar` conserva la propuesta; `1280-27`/`390-27`: al eliminar todas vuelve al estado vacío. Capturas `26`, `27`. |
| 15. Cerrar sesión | Cumplido | `1280-28` y `390-28`: `/api/me` queda en 401. Captura `28`. |
| 16. `/prueba` sin sesión | Cumplido | `T1280-01`…`T1280-05` y `T390-01`…`T390-05`: abre desde el enlace de login, 0 llamadas API y 0 escrituras en localStorage, total `$60.000`, texto largo limitado a 255 y el estado se pierde al recargar. Capturas `T01`…`T04`. |
| 17. Campos vacíos, textos largos, Tab y Enter | Cumplido | `1280-02`…`1280-04`, `1280-19`, `1280-20` y equivalentes 390: sin intentos API con campos vacíos, primer Tab enfoca email, Enter envía, `maxlength=255` y 422 de título largo muestra mensaje en español. Capturas `02`, `03`, `19`. |
| 18. Consola sin advertencias de React | Cumplido | `1280-29`, `390-29`, `T1280-05` y `T390-05`: 0 advertencias React y 0 errores de página. Los 6 mensajes `console` de los recorridos con sesión son los 401/422/500 provocados a propósito por los casos de validación, error forzado y comprobación de logout. |

### Comparación visual con `origin/main`

`web/test-results/review-cierre-compare.mjs` comparó texto y píxeles de capturas `fullPage` en 10 estados:

| Estado | Texto | Píxeles distintos |
| --- | --- | --- |
| Login 1280 | Igual (108/108) | 0 / 1.024.000 |
| Registro 1280 | Igual (143/143) | 0 / 1.024.000 |
| `/prueba` vacío 1280 | Igual (243/243) | 0 / 1.095.680 |
| `/prueba` editor 1280 | Igual (525/525) | 0 / 1.262.080 |
| Editor con sesión 1280 | Igual (479/479) | 0 / 1.190.400 |
| Login 390 | Igual (108/108) | 0 / 329.160 |
| Registro 390 | Igual (143/143) | 0 / 329.160 |
| `/prueba` vacío 390 | Igual (188/188) | 0 / 354.120 |
| `/prueba` editor 390 | Igual (487/487) | 29 / 520.650 |
| Editor con sesión 390 | Igual (441/441) | 0 / 495.690 |

## Problemas encontrados

- **Detalle — 29 píxeles distintos en `/prueba` con editor a 390×844.** Reproducción: ejecutar `review-cierre-compare.mjs`, abrir `/prueba` en ambas instancias, crear una propuesta desde la barra lateral móvil, rellenar título `Comparable`, trabajo `Servicio`, horas `2` y valor hora `25000`, esperar a `Guardado` y comparar `review-cierre-compare-actual-prueba-editor-390.png` con `review-cierre-compare-main-prueba-editor-390.png`. Los 29 píxeles están en `x=28..55`, `y=795..823`, dentro de la barra lateral móvil, con diferencias de 1 a 37 unidades en grayscale; el texto es idéntico y el recorrido funciona igual. Se repitió tres veces con el mismo resultado. Gravedad: **detalle**; compatible con antialias/estado de foco tras el clic, no funcional y no bloquea.
- No hay bloqueantes ni mejoras pendientes.
- Nota de método: varios scripts temporales fallaron por supuestos del revisor, no por la app: roles de Radix, `nav[aria-label='Lista de propuestas']` oculto y `innerText` vacío, barra lateral móvil, montaje del editor en `/prueba`, filtro de logs que ignoraba `localhost:8000`, falsos positivos por `"id":${removedId}` en PATCH, espera de POST en modo prueba e hidratación del registro en `origin/main`. Se corrigieron los scripts y el recorrido final pasó completo en ambos tamaños.

## Lo que funcionó bien

- El autoguardado agrupa ediciones, valida antes de enviar, conserva el borrador ante errores y reintenta sin perder texto.
- El cambio entre propuestas no mezcla borradores y actualiza la caché sin recargar.
- Añadir, escribir y quitar un ítem de inmediato no deja PATCH con el id eliminado ni errores 404.
- La sesión, la última propuesta abierta y el logout se comportan igual tras recarga.
- El modo `/prueba` es realmente local: sin API, sin localStorage y con el estado efímero.
- La navegación móvil y la barra lateral mantienen los mismos textos y flujos que en escritorio.
- No aparece ninguna advertencia de React en los dos viewports ni en modo prueba.

## Capturas usadas

Recorrido independiente, generado por `web/test-results/review-cierre-flow.mjs` y registrado en `web/test-results/review-cierre-results.json`:

- 1280×800: `review-cierre-01-redirect-1280.png`, `02-vacio`, `03-login-error`, `04-registro`, `05-sesion-recarga`, `06-lista-vacia`, `07-crear-A`, `10-recuerda-ultima`, `12-doble-clic`, `14-item-editado`, `15-tarifa-invalida`, `16-tarifa-valida`, `17-error-forzado`, `19-texto-largo`, `21-cambio-rapido-sidebar`, `22-cambio-rapido-vuelta`, `24-cambio-tras-guardado`, `25-add-remove`, `26-eliminar-cancelar`, `27-estado-vacio`, `28-logout`, todas con sufijo `-1280.png`.
- 390×844: las mismas capturas con sufijo `-390.png`.
- `/prueba`: `review-cierre-T01-prueba-inicio`, `T02-prueba-editada`, `T03-prueba-largo` y `T04-prueba-recarga`, con sufijos `-1280.png` y `-390.png`.

Comparación con `origin/main`, generada por `review-cierre-compare.mjs` y `review-cierre-compare.json`:

- `review-cierre-compare-actual-{login,register,prueba,prueba-editor,sesion-editor}-{1280,390}.png` frente a las correspondientes `review-cierre-compare-main-*.png`.

## Fuera del alcance de esta revisión

Los pasos 3, 4 y 5 de la tarea 011 (check con `timeout 295s`, push y fast-forward de `main`, y el `## Reporte` local) los ejecuta el implementador; este revisor no hizo commits, pushes ni merges. No se encontraron logs `/tmp/propuestas-011-check.log` ni `/tmp/propuestas-011-push.log` durante la revisión.

## Veredicto

**APROBADO.** Todos los flujos obligatorios pasaron a 1280×800 y 390×844, `/prueba` funcionó sin sesión, la consola quedó sin advertencias de React y no hay cambios funcionales frente a `origin/main`. El único detalle visual es la diferencia de 29 píxeles en la barra lateral móvil del editor de prueba, sin impacto funcional.

APROBADO
