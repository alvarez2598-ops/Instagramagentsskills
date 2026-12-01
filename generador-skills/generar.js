#!/usr/bin/env node
// Generador de skills (SKILL.md) para Claude, sobre cualquier tema.
//
// Uso:
//   node generador-skills/generar.js                       -> modo interactivo (pregunta todo)
//   node generador-skills/generar.js --nombre reels-taller --tipo contenido \
//        --tema "reels para un taller mecánico" \
//        --descripcion "Escribe guiones de reels... Usar cuando..." [--destino .claude/skills] [--forzar]
//   node generador-skills/generar.js --listar             -> muestra los tipos de plantilla
//   node generador-skills/generar.js --validar <carpeta>  -> revisa que la skill cumpla las reglas
//   node generador-skills/generar.js --zip <carpeta>      -> empaqueta para subir a claude.ai
//
// Sin dependencias externas (solo Node >= 18).

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execFileSync } = require('child_process');

const PLANTILLAS = require('./plantillas');

// ---------- utilidades ----------

function slugify(s) {
  return String(s)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 64).replace(/-+$/, '');
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

function preguntar(rl, texto, porDefecto = '') {
  const sufijo = porDefecto ? ` [${porDefecto}]` : '';
  return new Promise((res) => rl.question(`${texto}${sufijo}: `, (r) => res(r.trim() || porDefecto)));
}

function rellenar(plantilla, datos) {
  return plantilla.replace(/\{\{(\w+)\}\}/g, (_, k) => (datos[k] !== undefined ? datos[k] : `{{${k}}}`));
}

// ---------- validación ----------

function leerFrontmatter(texto) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const fm = {};
  for (const linea of m[1].split(/\r?\n/)) {
    const mm = linea.match(/^(\w[\w-]*):\s*(.*)$/);
    if (mm) fm[mm[1]] = mm[2].replace(/^["']|["']$/g, '');
  }
  return fm;
}

function validar(carpeta) {
  const errores = [];
  const avisos = [];
  const archivo = path.join(carpeta, 'SKILL.md');
  if (!fs.existsSync(archivo)) return { errores: [`No existe ${archivo}`], avisos };

  const texto = fs.readFileSync(archivo, 'utf8');
  const fm = leerFrontmatter(texto);
  if (!fm) errores.push('Falta el frontmatter (--- name / description ---) al inicio del archivo.');
  else {
    if (!fm.name) errores.push('Falta "name" en el frontmatter.');
    else {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.name)) errores.push(`"name" debe ser kebab-case (minúsculas, números, guiones): "${fm.name}"`);
      if (fm.name.length > 64) errores.push('"name" supera 64 caracteres.');
      if (fm.name !== path.basename(path.resolve(carpeta))) avisos.push(`"name" (${fm.name}) no coincide con el nombre de la carpeta (${path.basename(path.resolve(carpeta))}).`);
    }
    if (!fm.description) errores.push('Falta "description" en el frontmatter.');
    else {
      if (fm.description.length > 1024) errores.push(`"description" supera 1024 caracteres (${fm.description.length}).`);
      if (fm.description.length < 60) avisos.push('"description" es muy corta: Claude puede no saber cuándo activarla.');
      if (!/usar cuando|use when|cuando el usuario/i.test(fm.description)) avisos.push('"description" no dice cuándo usarla (agregá "Usar cuando ...").');
      if (/[<>]/.test(fm.description)) errores.push('"description" no puede contener < ni >.');
    }
  }
  const pendientes = texto.match(/\{\{\w+\}\}|TODO|COMPLETAR/g);
  if (pendientes) avisos.push(`Quedan ${pendientes.length} marcadores sin completar (${[...new Set(pendientes)].join(', ')}).`);
  const lineas = texto.split('\n').length;
  if (lineas > 500) avisos.push(`SKILL.md tiene ${lineas} líneas: mové material largo a references/.`);
  if (!/ejemplo/i.test(texto)) avisos.push('No hay ningún ejemplo: agregá al menos uno (entrada → salida).');
  return { errores, avisos };
}

function imprimirValidacion(carpeta) {
  const { errores, avisos } = validar(carpeta);
  for (const e of errores) console.log(`  ✗ ${e}`);
  for (const a of avisos) console.log(`  ! ${a}`);
  if (!errores.length && !avisos.length) console.log('  ✓ Todo en orden.');
  return errores.length === 0;
}

// ---------- empaquetado ----------

function zip(carpeta) {
  const abs = path.resolve(carpeta);
  const nombre = path.basename(abs);
  const salida = path.resolve(path.dirname(abs), `${nombre}.zip`);
  if (fs.existsSync(salida)) fs.unlinkSync(salida);
  execFileSync('zip', ['-r', '-q', salida, nombre], { cwd: path.dirname(abs) });
  return salida;
}

// ---------- generación ----------

function generar(datos, destino, forzar) {
  const tpl = PLANTILLAS[datos.tipo];
  const carpeta = path.join(destino, datos.nombre);
  if (fs.existsSync(carpeta) && !forzar) {
    throw new Error(`Ya existe ${carpeta}. Usá --forzar para sobrescribir.`);
  }
  fs.mkdirSync(carpeta, { recursive: true });
  const listaDisparadores = (datos.disparadores || '')
    .split(/[;|]/).map((s) => s.trim()).filter(Boolean)
    .map((s) => `- "${s}"`).join('\n') || '- "COMPLETAR: frase con la que el usuario lo pediría"';
  const ctx = { ...datos, titulo: datos.titulo || datos.tema, listaDisparadores };
  fs.writeFileSync(path.join(carpeta, 'SKILL.md'), rellenar(tpl.skill, ctx));
  for (const [rel, contenido] of Object.entries(tpl.extras || {})) {
    const p = path.join(carpeta, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, rellenar(contenido, ctx));
  }
  return carpeta;
}

async function modoInteractivo(args) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log('\nGenerador de skills — respondé y presioná Enter (Enter vacío = valor sugerido)\n');
    console.log('Tipos disponibles:');
    for (const [k, v] of Object.entries(PLANTILLAS)) console.log(`  - ${k.padEnd(10)} ${v.resumen}`);
    const tema = args.tema || await preguntar(rl, '\nTema de la skill (ej: "reels para taller mecánico")');
    const tipo = args.tipo || await preguntar(rl, 'Tipo de plantilla', 'generica');
    const nombre = args.nombre || await preguntar(rl, 'Nombre (kebab-case)', slugify(tema));
    const objetivo = args.objetivo || await preguntar(rl, '¿Qué entrega? (resultado concreto)', `un resultado sobre ${tema}`);
    const disparadores = args.disparadores || await preguntar(rl, 'Frases que la activan (separadas por ;)', `ayudame con ${tema}`);
    const descripcion = args.descripcion || await preguntar(
      rl, 'Descripción (qué hace + "Usar cuando...")',
      `Genera ${objetivo}. Usar cuando el usuario pida ${disparadores.split(';')[0].trim()} o algo relacionado con ${tema}.`,
    );
    const tono = args.tono || await preguntar(rl, 'Tono / idioma', 'español con voseo, cercano y profesional');
    const destino = args.destino || await preguntar(rl, 'Carpeta destino', '.claude/skills');
    return { tema, tipo, nombre, objetivo, disparadores, descripcion, tono, destino };
  } finally {
    rl.close();
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.ayuda || args.help) {
    console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 13).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
    return;
  }
  if (args.listar) {
    for (const [k, v] of Object.entries(PLANTILLAS)) console.log(`${k.padEnd(10)} ${v.resumen}`);
    return;
  }
  if (args.validar) {
    console.log(`Validando ${args.validar}`);
    process.exitCode = imprimirValidacion(args.validar) ? 0 : 1;
    return;
  }
  if (args.zip) {
    if (!imprimirValidacion(args.zip)) { process.exitCode = 1; return; }
    console.log(`Paquete listo: ${zip(args.zip)}`);
    return;
  }

  const faltan = !args.tema || !args.descripcion;
  const d = faltan && process.stdin.isTTY ? await modoInteractivo(args) : {
    tema: args.tema,
    tipo: args.tipo || 'generica',
    nombre: args.nombre || slugify(args.tema || ''),
    objetivo: args.objetivo || `un resultado sobre ${args.tema}`,
    disparadores: args.disparadores || '',
    descripcion: args.descripcion,
    tono: args.tono || 'español con voseo, cercano y profesional',
    destino: args.destino || '.claude/skills',
  };
  if (!d.tema || !d.descripcion) throw new Error('Faltan --tema y --descripcion (o ejecutalo en una terminal para el modo interactivo).');
  d.nombre = slugify(d.nombre);
  if (!PLANTILLAS[d.tipo]) throw new Error(`Tipo "${d.tipo}" no existe. Opciones: ${Object.keys(PLANTILLAS).join(', ')}`);
  d.descripcion = d.descripcion.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();

  const carpeta = generar(d, d.destino, Boolean(args.forzar));
  console.log(`\nSkill creada en ${carpeta}`);
  imprimirValidacion(carpeta);
  console.log('\nSiguiente paso: completá los marcadores COMPLETAR del SKILL.md (o pedile a Claude: "completá la skill ' + d.nombre + '").');
}

if (require.main === module) {
  main().catch((e) => { console.error(`Error: ${e.message}`); process.exit(1); });
}

module.exports = { slugify, validar, generar };
