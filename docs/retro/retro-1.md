# Retro 1 — Issues 1 a 3

Fecha: 25 de noviembre de 2026. Rama base revisada: `main` en `07049c6`.

## Qué salió bien

1. Los tres entregables recorrieron API, UI y pruebas: issue 1 (`5d5d737`), issue 2 (`0502518`) e issue 3 (`67e491b`, `b94d2d5`, `a9f1578`).
2. La lógica de dominio se fijó con Pest/Vitest antes de completarla; los cálculos de tasas incluyen casos de reconciliación y redondeo.
3. Los cambios de refactor se dividieron en commits por intención, como la cola de guardado (`498c742`) y el formato monetario (`40bd246`).
4. La tabla de AGENTS.md asigna reglas a herramientas concretas; gitleaks y `pnpm check` corren en los hooks.
5. La ejecución e2e en Docker pasó en WSL y produjo evidencia para los flujos de las tres issues.

## Reincidencias y prevención

### Codificación mezclada

**Problema:** archivos con BOM, CRLF y bytes Latin-1 podían entrar junto a texto UTF-8, lo que rompía la lectura o los checks. La corrección puntual quedó en `dc25f11`; el resguardo común llegó en `b80cb16`.

**Check para evitarlo:** ya existe `scripts/check-encoding.mjs`, integrado al inicio de `pnpm check`, más EditorConfig y .gitattributes. Mantenerlo como primera barrera; la revisión humana comprueba que una corrección localizada no convierta bytes válidos del resto del archivo.

### Capturas de Playwright reescritas por la verificación

**Problema:** los e2e escriben sobre capturas versionadas cada vez que corre `pnpm check`; después hay que restaurarlas manualmente. El historial registra capturas nuevas o reemplazadas en `5d5d737`, `0502518`, `96b312e`, `a9f1578`, `5b74d4d` y `086f466`. En issue 3, además, la primera captura se actualizó al corregir la espera del guardado (`a9f1578` → `5b74d4d`).

**Check para evitarlo:** primero separar la salida de la corrida habitual (directorio ignorado de resultados) de la evidencia aprobada que se versiona; generar o copiar a `evidence/` solo al preparar una entrega. Así el check completo no ensucia el árbol y la captura revisada sigue siendo verificable.

### Tests de totales sin tasas sembradas

**Problema:** las pruebas que necesitan tasas deben configurar su fixture; sin ellas el resultado correcto es un error de configuración, no un cálculo de respaldo. En `67e491b` los casos dependientes de tasas siembran `TaxRateSeeder`; el mismo commit conserva un caso que prueba explícitamente la creación sin tasas. `b94d2d5` implementó la lectura de la tabla y el error de validación.

**Check para evitarlo:** en cada caso Pest que requiere tasas, sembrar explícitamente el seeder (o usar un setup local solo para ese grupo). Mantener separado el caso sin tasas para que falle si alguien añade un fallback accidental. No sembrar globalmente para toda la suite.

### Versión distinta de pnpm en WSL

**Problema:** el repo fija `pnpm@10.34.6` desde `f6b57e5`, pero comprobé que `wsl -- pnpm --version` resuelve `11.24.0`; una shell de login resuelve `10.34.6`. La nota de entorno de `docs/roadmap.md` ya advertía que las shells no interactivas toman un PATH distinto.

**Check para evitarlo:** invocar pnpm mediante Corepack desde los comandos de verificación y comprobar que la versión activa coincide con `packageManager`. Hasta normalizar la invocación, cargar el entorno de login y revisar `pnpm --version` antes de un check o push.

### Carreras y tiempos de autoguardado

**Problema:** cambios concurrentes podían usar una propuesta obsoleta tras un `await`; también hubo que esperar el guardado real antes de validar los totales. La cola se endureció en `498c742` y su test asíncrono se corrigió en `e06f9c9`; la mutación obsoleta se cubrió en `146a819`; la sincronización del e2e quedó en `5b74d4d`.

**Check para evitarlo:** preferir la arquitectura de cola serial y estado actual por ref; cubrir el rechazo de una escritura seguido por otra y la mutación concurrente con Vitest. En Playwright, esperar una señal visible de guardado y evitar temporizadores fijos. Mantener la revisión humana para confirmar que el test no solo espera, sino que comprueba el valor persistido correcto.

## Filas propuestas para AGENTS.md

Estas reglas se proponen para una pasada posterior; no se añadieron a la tabla actual:

| Regla propuesta | Quién la impondría |
|---|---|
| Los tests que dependen de datos sembrados preparan sus fixtures localmente; los casos de configuración ausente se mantienen sin seeder. | Pest |
| La ejecución normal de e2e no sobrescribe capturas versionadas; la evidencia se actualiza como acción explícita de entrega. | Playwright y revisión del diff |
| Las verificaciones usan la versión `packageManager` del repo, también en shells no interactivas de WSL. | Corepack y hook |
| Los guardados concurrentes se serializan y los tests cubren rechazo y actualización mientras hay una escritura pendiente. | Vitest |

## Qué no sirvió y conviene sacar

Conviene sacar del flujo normal el efecto secundario de regenerar archivos en `evidence/` dentro de cada `pnpm check`: obliga a revisar y restaurar capturas aunque el código no cambie. La evidencia debe actualizarse cuando se revisa una entrega, no en cada corrida rutinaria. Tampoco conviene confiar en una shell de WSL sin verificar qué pnpm tomó del PATH.

## Próximo bloque

- Primero TanStack Query: los incidentes más repetidos fueron las carreras de guardado y la sincronización entre estado local y API.
- Puede ordenar lecturas, invalidación y mutaciones, pero debe diseñarse para conservar la cola serial existente.
- Después de decidir esa arquitectura, Ponytail puede ayudar a mantener el diff acotado durante la adopción.
- Zod e Impeccable aportan validación de contratos y revisión visual, con menos relación directa con los fallos repetidos de estos tres issues.
