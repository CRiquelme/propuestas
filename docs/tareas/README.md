# Bandeja de tareas

Cada tarea es un archivo `docs/tareas/NNN-nombre-corto.md`, con `NNN` de tres dígitos: `001`, `002`…

## Encabezado

```
Estado: pendiente | en curso | hecha | bloqueada
Rama: <rama>
```

## Instrucción

La escribe el CTO. Nadie más la modifica.

## Reporte

Lo escribe quien implementa: qué hizo, commits, evidencia (gitleaks, check, hashes local y remoto, `git status --short`), veredicto del revisor y dudas.

## Flujo

- El CTO deja el archivo sin commitear; quien implementa lo commitea junto a su trabajo. Un archivo nuevo y sin seguimiento en `docs/tareas/` es esperable y no cuenta como árbol sucio.
- Si algo bloquea: `Estado: bloqueada`, explica por qué en el Reporte, commitea solo el archivo de la tarea, haz push y detente.
