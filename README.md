# Propuestas

[![CI](https://github.com/CRiquelme/propuestas/actions/workflows/ci.yml/badge.svg)](https://github.com/CRiquelme/propuestas/actions/workflows/ci.yml)

App para armar presupuestos y propuestas freelance en Chile: calcula boleta de honorarios y factura, permite modo prueba sin cuenta y guarda el trabajo automáticamente cuando hay sesión.

## Cómo probarlo

Con la app en marcha (orígenes `WEB_ORIGIN` y `API_ORIGIN` del `.env.example`):

| Ruta | Qué hace |
| --- | --- |
| `/` | Redirige a `/proposals` o `/login` según la sesión |
| `/login`, `/register` | Autenticación |
| `/proposals` | Workspace de propuestas |
| `/prueba` | Modo prueba (no persiste nada; también con «Probar sin cuenta») |
| `/docs/api` | Documentación OpenAPI 3.1 + UI en la API |
| `/docs/api.json` | Esquema OpenAPI en JSON |
| `GET /api/health` | Salud de la API |

## Stack

Monorepo con pnpm vía Corepack (`packageManager`: `pnpm@10.34.6`).

- **Web** (`web/`): Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn, Zod, Zustand, TanStack Query
- **Tests web**: Vitest, fast-check, Playwright
- **API** (`api/`): Laravel (PHP 8.4), Sanctum, Scramble (OpenAPI 3.1 en `/docs/api`), Pest, Pint, Larastan
- **Datos**: SQLite (`DB_CONNECTION=sqlite`; el contenedor de la API crea `database/database.sqlite`, migra y hace seed)
- **Orquestación**: Docker Compose (`compose.yaml`: servicios `web` y `api`; sin servicio de base de datos aparte)

## Levantar en local con Docker

Camino principal:

```bash
cp .env.example .env
docker compose up --build
```

Los orígenes y puertos públicos salen del `.env.example` (`WEB_ORIGIN`/`WEB_PORT`, `API_ORIGIN`/`API_PORT`). Con esos valores por defecto:

- Web: `WEB_ORIGIN`
- API: `API_ORIGIN`
- Docs: `API_ORIGIN` + `/docs/api`

El contenedor de la API genera su propio `.env` desde `api/.env.example`, crea la key, migra y hace seed.

Para bajar:

```bash
docker compose down
```

### Desarrollo nativo (opcional)

Sin Docker, en la raíz del monorepo:

```bash
corepack enable
corepack pnpm --dir web install
composer --working-dir=api install
```

Luego usa los scripts de `web/package.json` (`corepack pnpm --dir web dev`, etc.) y los de `api/composer.json` / Artisan según necesites. La verificación del monorepo sigue siendo con los comandos de abajo.

## Verificación

Desde la raíz:

```bash
corepack pnpm check:fast
```

Encoding + API (`composer check`: Pint, PHPStan, Pest) + web rápido (Prettier, ESLint, typecheck, Vitest). **No** corre E2E con Docker.

```bash
corepack pnpm check
```

Lo mismo que `check:fast` más E2E.

```bash
corepack pnpm e2e
```

Solo E2E (vía `scripts/e2e-docker.sh`).

## Estructura

```
web/                 Frontend Next.js
api/                 API Laravel
compose.yaml         Docker Compose (web + api)
compose.e2e.yaml     Compose para E2E
scripts/             Utilidades del monorepo
docs/                Documentación (p. ej. docs/feature-map.md)
```

Mapa de funcionalidades de la UI: [`docs/feature-map.md`](docs/feature-map.md).

## API

Documentación interactiva en `/docs/api` sobre `API_ORIGIN`. El esquema es OpenAPI 3.1 generado con Scramble (`/docs/api.json`).