#!/usr/bin/env node
// Logs in to TrainingPeaks through the web login and prints a JSON report with:
// - today's completed (and planned) workouts
// - tomorrow's planned workouts
// - fitness / fatigue / form (CTL / ATL / TSB) for the last 14 days
// - daily metrics (HRV, resting HR, sleep, etc.) for the last 7 days
//
// Credentials come from the environment variables TP_USERNAME and TP_PASSWORD.
// Usage: node trainingpeaks/tp_report.js [YYYY-MM-DD]   (defaults to today in America/Asuncion)

const { chromium } = require('playwright');

const TZ = 'America/Asuncion';
const API = 'https://tpapi.trainingpeaks.com';

function isoDate(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

async function login(page) {
  const user = process.env.TP_USERNAME;
  const pass = process.env.TP_PASSWORD;
  if (!user || !pass) throw new Error('Faltan las variables TP_USERNAME / TP_PASSWORD en el entorno.');

  await page.goto('https://home.trainingpeaks.com/login', { waitUntil: 'domcontentloaded' });
  // Accept cookie banners if present.
  for (const sel of ['#onetrust-accept-btn-handler', 'button:has-text("Accept")']) {
    const b = page.locator(sel).first();
    if (await b.isVisible().catch(() => false)) await b.click().catch(() => {});
  }
  await page.fill('#Username', user);
  await page.fill('#Password', pass);
  // Wait for the invisible reCAPTCHA v3 token to be filled in.
  await page
    .waitForFunction(() => document.getElementById('captcha-token')?.value, null, { timeout: 20000 })
    .catch(() => {});
  await Promise.all([
    page.waitForLoadState('domcontentloaded'),
    page.locator('form[name="login-form"] [type="submit"], #btnSubmit, button[type="submit"]').first().click(),
  ]);
  await page.waitForTimeout(3000);

  const url = page.url();
  if (/login/i.test(url)) {
    const err = (await page.locator('.validation-summary-errors, .field-validation-error, .error').allInnerTexts().catch(() => []))
      .join(' ')
      .trim();
    const mfa = await page.locator('#SelectedMfaMethod, input[name*="Code" i]').count();
    throw new Error(
      `El login no avanzó (url: ${url}). ${err ? 'Mensaje: ' + err + '. ' : ''}${
        mfa ? 'Puede estar pidiendo verificación (MFA) o captcha.' : ''
      }`
    );
  }
}

async function main() {
  const day = process.argv[2] || isoDate(new Date());
  const tomorrow = addDays(day, 1);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    locale: 'es-PY',
    timezoneId: TZ,
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();
  try {
    await login(page);

    // Exchange the session cookie for an API bearer token.
    const tokRes = await context.request.get(`${API}/users/v3/token`);
    if (!tokRes.ok()) throw new Error(`No se obtuvo token de API (${tokRes.status()}).`);
    const tok = await tokRes.json();
    const accessToken = tok.token?.access_token || tok.access_token;
    const headers = { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' };

    const get = async (path) => {
      const r = await context.request.get(API + path, { headers });
      return r.ok() ? r.json() : { error: r.status(), path };
    };
    const post = async (path, data) => {
      const r = await context.request.post(API + path, { headers, data });
      return r.ok() ? r.json() : { error: r.status(), path };
    };

    const me = await get('/users/v3/user');
    const user = me.user || me;
    const athleteId = user.athletes?.[0]?.athleteId || user.userId || user.personId;

    const workouts = await get(`/fitness/v6/athletes/${athleteId}/workouts/${day}/${tomorrow}`);
    const pmc = await post(
      `/fitness/v1/athletes/${athleteId}/reporting/performancedata/${addDays(day, -13)}/${tomorrow}`,
      { atlConstant: 7, atlStart: 0, ctlConstant: 42, ctlStart: 0, workoutTypes: [] }
    );
    const metrics = await get(
      `/metrics/v3/athletes/${athleteId}/consolidatedtimedmetrics/${addDays(day, -6)}/${day}`
    );

    const pick = (w) => ({
      fecha: (w.workoutDay || '').slice(0, 10),
      titulo: w.title,
      tipo: w.workoutTypeValueId,
      completado: w.totalTime != null || w.distance != null,
      planificado: { horas: w.totalTimePlanned, distancia_m: w.distancePlanned, tss: w.tssPlanned, descripcion: w.description },
      realizado: {
        horas: w.totalTime,
        distancia_m: w.distance,
        tss: w.tssActual,
        if: w.if,
        fc_media: w.heartRateAverage,
        potencia_media: w.powerAverage,
        np: w.normalizedPowerActual,
        rpe: w.rpe,
        sensacion: w.feeling,
        comentario_atleta: w.athleteComments,
      },
      notas_entrenador: w.coachComments,
    });
    const list = Array.isArray(workouts) ? workouts.map(pick) : workouts;

    console.log(
      JSON.stringify(
        {
          fecha: day,
          atleta: { nombre: `${user.firstName || ''} ${user.lastName || ''}`.trim(), athleteId },
          entrenos_hoy: Array.isArray(list) ? list.filter((w) => w.fecha === day) : list,
          plan_manana: Array.isArray(list) ? list.filter((w) => w.fecha === tomorrow) : [],
          forma_ultimos_14_dias: Array.isArray(pmc)
            ? pmc.map((p) => ({ fecha: (p.workoutDay || '').slice(0, 10), tss: p.tssActual, ctl: p.ctl, atl: p.atl, tsb: p.tsb }))
            : pmc,
          metricas_ultimos_7_dias: metrics,
        },
        null,
        2
      )
    );
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
