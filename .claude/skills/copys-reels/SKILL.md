---
name: copys-reels
description: Escribe los copys de un reel ya editado para Instagram y TikTok, con texto del gancho en pantalla, textos por escena, caption, CTA, hashtags y primer comentario, a partir del video, su transcripción o una descripción. Usar cuando el usuario pida "copy para este reel", "caption para el video", "textos para el reel", "qué le pongo a este video" o suba un video que editó para publicar.
---

# Copys para reels

Recibís un reel que el usuario ya editó y le escribís todos los textos para publicarlo: lo que va **sobre el video** y lo que va **en la publicación**.

## Paso 1 — Entender el video

Usá lo que el usuario te dé, en este orden de preferencia:

1. **Archivo de video** (.mp4, .mov): extraé fotogramas y duración con
   `bash .claude/skills/copys-reels/scripts/fotogramas.sh <video>`
   y mirá las imágenes que genera (te dice la carpeta). Con eso identificá escenas, qué se muestra y en qué segundo.
   El script no transcribe el audio: si el video tiene voz o diálogo importante, pedí la transcripción o un resumen de lo que se dice.
2. **Transcripción o guion** pegado en el chat.
3. **Descripción** del usuario ("muestro el antes y después de un pulido").

Antes de escribir, leé `references/marca.md` si tiene datos completos (nombre del negocio, tono, CTA, hashtags fijos). Si no hay datos de marca, escribí en tono neutro y cercano, y no inventes nombre, teléfono, dirección ni precios.

Solo preguntá si no se puede saber **de qué trata el video**. El resto (objetivo, público) asumilo y aclaralo en una línea al final.

## Paso 2 — Escribir

Reglas:

- **Gancho en pantalla (0–2 s)**: máximo 8 palabras, se lee de un vistazo. Tiene que generar curiosidad o nombrar un problema concreto. Nada de "Hola a todos" ni "En este video...".
- **Textos por escena**: frases cortas (máx. 6–7 palabras) que acompañan lo que se ve, con el segundo aproximado. No repitas lo que ya dice la voz en off.
- **Caption**: la primera línea es otro gancho (es lo único visible antes de "más"). Después, 2 a 5 líneas cortas con valor o contexto, y al final una CTA. Usá emojis con moderación (0–3).
- **CTA**: una sola acción concreta (escribinos "QUIERO", guardalo, compartilo con..., agendá por WhatsApp).
- **Hashtags**: entre 5 y 8, mezclando los del nicho, los locales (ciudad o país, si se conocen) y los de marca. Nada de hashtags genéricos tipo #love o #instagood.
- **Primer comentario**: una pregunta que invite a responder o un dato extra.
- Español con voseo, salvo que la guía de marca diga otra cosa. Revisá la ortografía.
- No prometas resultados ni inventes datos técnicos, precios o garantías que no estén en el video o la guía de marca.

## Paso 3 — Formato de salida

Entregá exactamente esto, listo para copiar:

```
🎬 GANCHOS EN PANTALLA (elegí uno)
A) ...
B) ...
C) ...

📝 TEXTOS POR ESCENA
00:00 – ...
00:04 – ...
00:09 – ...

✍️ CAPTION
<línea gancho>

<cuerpo>

<CTA>

#️⃣ HASHTAGS
#... #... #...

💬 PRIMER COMENTARIO
...

🔁 VARIANTE CORTA (para TikTok / historias)
...
```

Al final, en una línea, agregá: *Supuse: <objetivo / público asumido>.* Si el usuario pide "otra opción", cambiá el ángulo (beneficio → problema → curiosidad → prueba social) en lugar de reescribir con sinónimos.

## Ejemplo

**Pedido:** "Copy para este reel: es un auto con los faros amarillentos, los pulo y quedan transparentes. Dura 20 segundos, sin voz, solo música."

**Respuesta:**

```
🎬 GANCHOS EN PANTALLA (elegí uno)
A) Tus faros no están rotos, están sucios
B) De amarillo a nuevo en 20 segundos
C) ¿Todavía manejás así de noche?

📝 TEXTOS POR ESCENA
00:00 – Faros opacos = ves menos de noche
00:05 – Lijado en húmedo
00:10 – Pulido
00:15 – Sellado UV para que dure
00:18 – Antes / después 👀

✍️ CAPTION
Los faros amarillentos no se cambian: se recuperan.

Con el tiempo, el sol opaca el policarbonato y la luz pierde alcance.
Lijado, pulido y sellado UV, y vuelven a verse como nuevos.

¿Los tuyos están así? Escribinos "FAROS" y te pasamos el presupuesto.

#️⃣ HASHTAGS
#pulidodefaros #restauraciondefaros #detailingautomotriz #tallermecanico #cuidadodelauto

💬 PRIMER COMENTARIO
¿Cuánto hace que no revisás tus faros? 👇

🔁 VARIANTE CORTA (para TikTok / historias)
De amarillo a nuevo ✨ ¿Te animás a mostrar los tuyos?
```

*Supuse: el objetivo es conseguir consultas y el público son dueños de autos de la zona.*

## Límites

- No publiques nada: esta skill solo escribe. Si el usuario quiere publicar, ofrecé la skill de publicación (por ejemplo `publora-skills:instagram-post`) y mostrá el texto final antes de hacerlo.
- No uses música, marcas ni personas de terceros como gancho sin que estén en el video.
- Si el video muestra datos personales (patentes, caras de clientes, teléfonos), avisalo para que el usuario los tape antes de publicar.
