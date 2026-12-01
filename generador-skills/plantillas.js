// Plantillas de SKILL.md por tipo. Los marcadores {{asi}} se reemplazan al generar;
// los textos "COMPLETAR" quedan para que el autor (o Claude) los termine.

const FRONT = `---
name: {{nombre}}
description: {{descripcion}}
---
`;

const CIERRE = `
## Límites

- No inventes datos (precios, cifras, nombres, fechas). Si faltan, pedilos.
- Antes de publicar, enviar o modificar datos reales, mostrale el resultado al usuario y pedí confirmación.
- COMPLETAR: otras cosas que esta skill nunca debe hacer.
`;

module.exports = {
  contenido: {
    resumen: 'Posts, reels, captions, guiones, carruseles, newsletters',
    skill: `${FRONT}
# {{titulo}}

Creás {{objetivo}} listo para publicar.

## Cuándo se usa

{{listaDisparadores}}

## Datos que necesitás

1. **Tema o producto** del contenido.
2. **Formato**: reel, carrusel, post, historia (por defecto: reel).
3. **Objetivo**: alcance, mensajes, ventas, confianza.
4. **Público**: COMPLETAR (ej: dueños de autos en Asunción, 25-55 años).

Si falta algo, asumí el valor por defecto y aclaralo al final.

## Proceso

1. Definí **una sola idea** central por pieza.
2. Escribí un **gancho** para los primeros 2 segundos / primera línea (pregunta, dato sorprendente o problema concreto).
3. Desarrollá en frases cortas; una idea por línea.
4. Cerrá con una **llamada a la acción** concreta (escribinos, guardalo, agendá).
5. Revisá el tono: {{tono}}. Consultá \`references/marca.md\` si existe.

## Formato de salida

\`\`\`
GANCHO: ...
GUION / TEXTO:
1. ...
2. ...
CTA: ...
CAPTION: ...
HASHTAGS: #... (5 a 10, mezcla de nicho y locales)
IDEA VISUAL: ...
\`\`\`

## Ejemplo

**Pedido:** "COMPLETAR: pedido típico del usuario"

**Respuesta:**
COMPLETAR: respuesta ideal completa, en el formato de arriba.
${CIERRE}`,
    extras: {
      'references/marca.md': `# Guía de marca — {{tema}}

- Nombre del negocio: COMPLETAR
- Tono: {{tono}}
- Palabras que usamos: COMPLETAR
- Palabras prohibidas: COMPLETAR
- Datos de contacto / CTA estándar: COMPLETAR
`,
    },
  },

  proceso: {
    resumen: 'Procedimientos paso a paso, con herramientas o sistemas',
    skill: `${FRONT}
# {{titulo}}

Ejecutás el proceso de {{tema}} de punta a punta para entregar {{objetivo}}.

## Cuándo se usa

{{listaDisparadores}}

## Herramientas

- COMPLETAR: conector / MCP / script que usa cada paso (ej: Kusystem, Publora, Gmail). Si no hay, borrá esta sección.

## Antes de empezar

Confirmá que tenés: COMPLETAR (datos obligatorios). Si falta alguno, pedilo en una sola pregunta.

## Pasos

1. COMPLETAR: primer paso (verbo en imperativo + qué revisar).
2. COMPLETAR: segundo paso.
3. Mostrá un resumen de lo que vas a hacer y **pedí confirmación** antes de cualquier acción que cambie datos reales.
4. Ejecutá y verificá el resultado (volvé a leer el dato o el estado).
5. Informá: qué se hizo, identificadores/links, y qué queda pendiente.

## Errores frecuentes

| Problema | Qué hacer |
|---|---|
| COMPLETAR | COMPLETAR |

## Ejemplo

**Pedido:** "COMPLETAR"
**Resultado esperado:** COMPLETAR
${CIERRE}`,
  },

  analisis: {
    resumen: 'Revisar datos o documentos y dar diagnóstico + recomendaciones',
    skill: `${FRONT}
# {{titulo}}

Analizás información sobre {{tema}} y entregás {{objetivo}}.

## Cuándo se usa

{{listaDisparadores}}

## Entradas aceptadas

- Archivos (PDF, Excel, CSV, imágenes) o datos pegados en el chat.
- COMPLETAR: sistemas de donde se pueden leer datos.

## Proceso

1. Identificá el período, la fuente y la unidad de los datos. Si hay ambigüedad, decilo.
2. Calculá las métricas clave: COMPLETAR (ej: ventas por semana, ticket promedio, margen).
3. Compará contra referencia: período anterior, meta o promedio.
4. Detectá 3 a 5 hallazgos, ordenados por impacto.
5. Para cada hallazgo, proponé una acción concreta y medible.

## Formato de salida

\`\`\`
RESUMEN (3 líneas)
MÉTRICAS CLAVE (tabla)
HALLAZGOS
1. Qué pasó — evidencia — por qué importa
RECOMENDACIONES
1. Acción — responsable sugerido — plazo
SUPUESTOS Y LIMITACIONES
\`\`\`

## Ejemplo

COMPLETAR: datos de entrada breves y el análisis esperado.
${CIERRE}`,
  },

  atencion: {
    resumen: 'Responder clientes, reclamos, objeciones, mensajes de WhatsApp/DM',
    skill: `${FRONT}
# {{titulo}}

Redactás respuestas a clientes sobre {{tema}} para lograr {{objetivo}}.

## Cuándo se usa

{{listaDisparadores}}

## Tono

{{tono}}. Mensajes cortos (máx. 4-5 líneas para WhatsApp/DM), sin tecnicismos innecesarios.

## Proceso

1. Identificá el tipo de mensaje: consulta, presupuesto, reclamo, objeción de precio, seguimiento.
2. Reconocé lo que dice el cliente en la primera línea (empatía concreta, no genérica).
3. Respondé con información precisa. Si no tenés el dato (precio, disponibilidad, horario), **no lo inventes**: dejá [DATO A CONFIRMAR].
4. Cerrá con un próximo paso claro (agendar, enviar foto, pasar por el local).
5. Si es un reclamo grave o amenaza legal, recomendá derivarlo a una persona.

## Respuestas modelo

| Situación | Respuesta base |
|---|---|
| "Está muy caro" | COMPLETAR |
| "¿Cuánto sale...?" | COMPLETAR |
| Reclamo por demora | COMPLETAR |

## Ejemplo

**Cliente:** "COMPLETAR"
**Respuesta:** COMPLETAR
${CIERRE}`,
  },

  generica: {
    resumen: 'Estructura base para cualquier otro tema',
    skill: `${FRONT}
# {{titulo}}

Entregás {{objetivo}}.

## Cuándo se usa

{{listaDisparadores}}

## Datos que necesitás

- COMPLETAR

## Instrucciones

1. COMPLETAR
2. COMPLETAR
3. Revisá el resultado contra el formato de salida antes de entregarlo.

## Formato de salida

COMPLETAR: plantilla literal de cómo debe verse la respuesta.

## Ejemplo

**Pedido:** "COMPLETAR"
**Respuesta:** COMPLETAR

Tono: {{tono}}.
${CIERRE}`,
  },
};
