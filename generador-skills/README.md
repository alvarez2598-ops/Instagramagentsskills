# Generador de skills

Crea skills de Claude (`SKILL.md`) sobre cualquier tema a partir de plantillas.

## Opción 1 — Pedírselo a Claude (recomendado)

En este repo, Claude Code carga la skill `.claude/skills/generador-skills`. Basta con decir:

> "Creá una skill para responder consultas de precios por WhatsApp del taller"

Claude hace las preguntas que falten, genera la skill en `.claude/skills/<nombre>/`, la valida y te dice cómo activarla.

## Opción 2 — Script

```bash
node generador-skills/generar.js                 # modo interactivo
node generador-skills/generar.js --listar        # tipos de plantilla
node generador-skills/generar.js \
  --tema "Reels para taller mecánico" --tipo contenido \
  --objetivo "un guion de reel de 30 segundos" \
  --disparadores "hacé un reel;guion para instagram" \
  --descripcion "Escribe guiones de reels de Instagram para un taller. Usar cuando pidan un reel o guion." \
  [--nombre reels-taller] [--tono "..."] [--destino .claude/skills] [--forzar]

node generador-skills/generar.js --validar .claude/skills/reels-taller   # revisa reglas
node generador-skills/generar.js --zip .claude/skills/reels-taller       # .zip para subir a claude.ai
```

| Tipo | Para qué |
|---|---|
| `contenido` | posts, reels, captions, guiones (incluye `references/marca.md`) |
| `proceso` | procedimientos paso a paso con herramientas/sistemas |
| `analisis` | diagnóstico de datos o documentos con recomendaciones |
| `atencion` | respuestas a clientes, reclamos, objeciones |
| `generica` | cualquier otro tema |

El script deja marcadores `COMPLETAR` donde hace falta conocimiento del negocio; la validación avisa cuáles quedan.
Para agregar un tipo nuevo, sumá una entrada en `plantillas.js`.
