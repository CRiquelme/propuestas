# ADR 0001: Stack de la aplicación

- **Estado:** Aceptado
- **Fecha:** 2026-11-24

## Contexto

La aplicación es un proyecto de portafolio para mostrar el flujo de desarrollo con agentes. Debe cubrir reglas de negocio tributarias, una interfaz editable y un entorno fácil de levantar y revisar. El stack está fijado por la decisión del proyecto.

## Decisión

- Laravel como API y capa de persistencia/reglas de negocio.
- Next.js como frontend web.
- Docker para empaquetar y ejecutar los servicios de forma reproducible.
- Git para control de cambios y colaboración.

## Motivos

- Laravel ofrece un lugar claro para validaciones, persistencia, cálculos, migraciones y seeders de tasas anuales.
- Next.js permite construir una interfaz web interactiva para editar propuestas e ítems y mostrar totales calculados.
- Docker permite levantar frontend, API y dependencias con una configuración reproducible para desarrollo y revisión del proyecto.
- La separación API/frontend hace visibles las responsabilidades de backend y frontend en una entrega de portafolio.

## Consecuencias

- Se deben mantener contratos y pruebas entre la API Laravel y la UI Next.js.
- Los seeders son la fuente inicial de tasas tributarias; la interfaz no las edita en el primer corte.
- La aplicación empieza monousuario y sin autenticación; multiusuario con auth se aborda después.
- La integración y los checks automatizados deben ejecutarse en el entorno Docker definido por el proyecto.
