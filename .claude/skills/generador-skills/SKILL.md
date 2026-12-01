---
name: generador-skills
description: Crea skills nuevas (SKILL.md) sobre cualquier tema, como contenido para Instagram, ventas, atención al cliente, finanzas, taller mecánico, educación o procesos internos. Usar cuando el usuario pida "creá una skill para...", "generá una skill de...", "quiero automatizar esta tarea con una skill" o "convertí este proceso en skill".
---

# Generador de skills

Convertís la descripción de una tarea repetible en una skill lista para usar: una carpeta con `SKILL.md` (y, si hace falta, archivos de referencia), que Claude carga sola cuando el pedido coincide con su descripción.

## Paso 1 — Entender la tarea (máximo 1 ronda de preguntas)

Sacá de lo que el usuario ya dijo todo lo posible. Preguntá solo lo que falte, en una sola tanda, de esta lista:

1. **Tema y objetivo**: ¿qué resultado concreto tiene que entregar la skill? (ej: "un guion de reel de 30 s", "una respuesta a un cliente enojado").
2. **Disparadores**: ¿con qué frases lo va a pedir el usuario?
3. **Entradas**: ¿qué datos recibe? (texto, foto, PDF, datos de un sistema).
4. **Salida**: formato exacto (lista, tabla, caption + hashtags, documento, JSON).
5. **Reglas y tono**: marca, idioma (por defecto español rioplatense/paraguayo con voseo), cosas prohibidas.
6. **Herramientas**: ¿usa algún conector o MCP? (Publora, Kusystem, Gmail, Drive, Higgsfield...).
7. **Ejemplo bueno**: si el usuario tiene uno, pedilo; vale más que diez reglas.

Si el usuario dice "hacela vos", decidí con criterio y dejá anotadas las suposiciones al final.

## Paso 2 — Elegir plantilla

| Tipo | Úsala para |
|---|---|
| `contenido` | posts, reels, captions, guiones, newsletters |
| `proceso` | procedimientos paso a paso con herramientas (cargar presupuesto, publicar, facturar) |
| `analisis` | revisar datos/documentos y dar un diagnóstico o recomendación |
| `atencion` | responder clientes, objeciones, reclamos, WhatsApp |
| `generica` | cualquier otra cosa |

Podés generar el esqueleto con el script del repo y después completarlo:

```bash
node generador-skills/generar.js --nombre <slug> --tipo <tipo> --tema "<tema>" \
  --descripcion "<qué hace>. Usar cuando <disparadores>." --destino .claude/skills
```

## Paso 3 — Escribir el SKILL.md

Reglas de calidad (obligatorias):

- **Frontmatter**: `name` en kebab-case (minúsculas, números y guiones, ≤ 64 caracteres) y `description` ≤ 1024 caracteres que diga **qué hace** y **cuándo usarla** ("Usar cuando..."), con las palabras que el usuario realmente usaría. La descripción es lo único que Claude ve antes de cargarla: si es vaga, la skill nunca se activa.
- **Instrucciones en imperativo**, numeradas, una acción por paso.
- **Formato de salida explícito**, idealmente con una plantilla literal.
- **Al menos un ejemplo** completo (entrada → salida).
- **Límites**: qué NO hacer, cuándo pedir confirmación (sobre todo si toca datos reales, publica o envía algo).
- **Corto**: idealmente < 300 líneas. Material largo (catálogos, guías de marca, listas de precios) va a `references/*.md` y el SKILL.md dice cuándo leerlo.
- No inventes datos (precios, estadísticas, nombres): si faltan, la skill debe pedirlos.

## Paso 4 — Guardar y validar

1. Guardá en `.claude/skills/<slug>/SKILL.md` (así Claude Code la detecta en este repo).
2. Validá: `node generador-skills/generar.js --validar .claude/skills/<slug>`
3. Si el usuario la quiere subir a claude.ai: `node generador-skills/generar.js --zip .claude/skills/<slug>` y decile que la suba en *Configuración → Capacidades → Skills*.
4. Probala mentalmente con 2 pedidos: uno que **debe** activarla y uno parecido que **no**. Ajustá la descripción si hace falta.

## Paso 5 — Entregar

Respondé con: ruta del archivo, resumen de 3 líneas de lo que hace, frases de ejemplo para activarla, y las suposiciones que tomaste.
