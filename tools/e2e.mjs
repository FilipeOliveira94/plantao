// End-to-end test: plays a full shift in every unit/specialty, always picking the correct answers.
// Requires Playwright (`npm ci && npx playwright install chromium`) and Python 3 to serve the files.
// It plays the site as GitHub Pages publishes it (P0-04): the files tools/build-site.mjs stages, under /plantao/.
// Usage: node tools/e2e.mjs [--shots dir]
// A check that jumps a shift to its end first holds the arrivals to the last minute (arrivedAt = endsAt - 1), or random walk-outs make it flaky.
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { buildSite } from './build-site.mjs';
import { clockLabelAt } from '../src/game/time.js';
import { consultTarget } from '../src/game/encounter.js';
import { ACTION_COST, UNITS } from '../src/data/catalog.js';
import { drawGoals, periodKeys, DAILY_XP } from '../src/game/goals.js';
import { dailyPlan, shareText } from '../src/game/daily.js';
import { SAVE_VERSION, LEVELS, DISTINCTION_XP } from '../src/game/progress.js';

const require = createRequire(import.meta.url);
let chromium, devices;
try { ({ chromium, devices } = require('playwright')); } catch (e) {
  if (e.code !== 'MODULE_NOT_FOUND') throw e;
  console.error('Playwright not found: run `npm ci && npx playwright install chromium`.');
  process.exit(1);
}

const PORT = Number(process.env.E2E_PORT) || 8765; // set E2E_PORT when another checkout already serves 8765
const shotsIdx = process.argv.indexOf('--shots');
const SHOTS = shotsIdx > -1 ? process.argv[shotsIdx + 1] : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

// the published files only, at the same sub-path as https://filipeoliveira94.github.io/plantao/
// The Pages workflow (P0-08) tests the folders it uploads instead: E2E_SITE_DIR is served at /plantao/<E2E_PATH>
// (E2E_PATH is "" for the release at the root, "dev/" for main), and E2E_CHANNEL is the build it must find there.
const SITE_DIR = process.env.E2E_SITE_DIR ? resolve(process.env.E2E_SITE_DIR) : null;
const SITE_PATH = process.env.E2E_PATH || '';
const CHANNEL = process.env.E2E_CHANNEL || 'release';
if (!/^(?:[a-z0-9-]+\/)*$/.test(SITE_PATH)) { console.error(`E2E_PATH must be empty or like "dev/", got "${SITE_PATH}".`); process.exit(2); }
if (SITE_DIR && !existsSync(join(SITE_DIR, 'index.html'))) { console.error(`E2E_SITE_DIR ${SITE_DIR} holds no index.html.`); process.exit(2); }
const serveRoot = mkdtempSync(join(tmpdir(), 'plantao-e2e-'));
let server;
process.on('exit', () => { server?.kill(); rmSync(serveRoot, { recursive: true, force: true }); }); // never leave the server or the copy behind
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130));
if (SITE_DIR) cpSync(SITE_DIR, join(serveRoot, 'plantao', SITE_PATH), { recursive: true });
else buildSite(join(serveRoot, 'plantao'));
// test-only fixtures sit beside the site, never inside it
cpSync(new URL('./fixtures', import.meta.url), join(serveRoot, 'test-fixtures'), { recursive: true });
const SITE = `http://localhost:${PORT}/plantao/${SITE_PATH}`;
// the seed for the shifts whose checks must not depend on the clock (#157): the hotspots and the deterioration runs
const SHIFT_SEED = 157;
server = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', serveRoot], { stdio: 'ignore' });
// wait until our server answers (a slow CI runner can take more than a second)
for (let tries = 0; ; tries++) {
  if (server.exitCode !== null) {
    console.error(`E2E server exited (is port ${PORT} already in use?).`);
    process.exit(1);
  }
  try { if ((await fetch(SITE, { signal: AbortSignal.timeout(1000) })).ok) break; } catch { /* not up yet */ }
  if (tries >= 50) {
    console.error(`E2E server did not start on port ${PORT}.`);
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 200));
}

const browser = await chromium.launch();
// The intro trailer (P4-07) plays on a first visit. Every run below starts as a player who has seen it, so it
// reaches the menu as before; trailerRun opens its contexts with rawNewContext, without that mark.
const TRAILER_SEEN = () => {
  for (const k of ['plantao.save.v1.trailer', 'plantao.dev.save.v1.trailer']) {
    try { localStorage.setItem(k, '1'); } catch { /* about:blank has no storage */ }
  }
};
const rawNewContext = browser.newContext.bind(browser);
const rawNewPage = browser.newPage.bind(browser);
browser.newContext = async (opts) => { const c = await rawNewContext(opts); await c.addInitScript(TRAILER_SEEN); return c; };
browser.newPage = async (opts) => { const p = await rawNewPage(opts); await p.addInitScript(TRAILER_SEEN); return p; };
// Shared visibility and scroll checks (AGENTS.md, "Test checks"). inScrollBox: the element is inside the viewport
// and inside the visible box of every clipping ancestor, so a tab scrolled out of its row fails even though it
// renders (getClientRects alone passed for one).
const inScrollBox = (loc) => loc.evaluate((el) => {
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height || r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1) return false;
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    const s = getComputedStyle(a);
    if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
    const b = a.getBoundingClientRect();
    if (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1) return false;
  }
  return true;
});
// canScroll: the page (or the element `sel`) has more content than its box. A "does not scroll" check asserts it
// first, or it passes whatever the code does.
const canScroll = (p, sel = null) => p.evaluate((s) => {
  const el = s ? document.querySelector(s) : document.scrollingElement;
  return !!el && el.scrollHeight > el.clientHeight + 1;
}, sel);
// A patient who worsened while waiting (P1-07) must be reassessed before the decision: examine the item as a
// player would, then go back to the Decisão tab (the choices made there are kept). Any run can meet one.
// Starts the chosen shift and plays it supervised (PLT-35). From 3000 XP on (Residente R1, which opens every unit) a
// shift plays the resident tier, which hides the chart's highlights these flows check; difficultyRun covers each tier.
async function startSupervised(pg) {
  await pg.getByRole('button', { name: /Começar plantão/ }).click();
  await pg.waitForSelector('.game');
  await pg.evaluate(() => window.__plantao.shift.setTier('supervised'));
}

async function reassessIfNeeded(pg) {
  if (!await pg.evaluate(() => !!window.__plantao.shift.current?.needsReassessment)) return false;
  await pg.getByRole('tab', { name: /Exame físico/ }).click();
  await pg.locator('[data-step=reassess]').click();
  await pg.getByRole('tab', { name: /Decisão/ }).click();
  return true;
}
// A reload in the middle of a shift brings the menu back with that shift saved (P3-14). The runs that reload to get a
// fresh shift discard it, as a player would, so their next "Começar plantão" asks nothing.
async function reloadFresh(pg) {
  await pg.evaluate(() => { location.reload(); });
  await pg.waitForSelector('.unit');
  const drop = pg.locator('.resume-card').getByRole('button', { name: 'Descartar' });
  if (await drop.count()) await drop.click();
}
const errors = [];

try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 820 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  // a file left out of the published site, or a path that breaks under /plantao/, shows up as a failed request
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()} (${r.failure()?.errorText})`));
  // arrival popups: the full-shift runs answer "Depois"; the arrival check near the end covers both answers
  const arrivalCard = page.locator('.popup.arrival:not(.out)');
  const dismissArrival = async () => { await arrivalCard.getByRole('button', { name: 'Depois' }).click(); };
  await page.addLocatorHandler(arrivalCard, dismissArrival, { noWaitAfter: true });
  // random event popups (P1-09, about one shift in six): the full-shift runs close them; the event check below covers them
  const eventCard = page.locator('.popup.event:not(.out)');
  await page.addLocatorHandler(eventCard, async () => { await eventCard.getByRole('button', { name: 'Entendi' }).click(); }, { noWaitAfter: true });
  // next step (P2-01): exactly one highlighted action on screen, skipping a popup on its way out
  const steps = () => page.evaluate(() => [...document.querySelectorAll('.next-step')].filter((el) => !el.closest('.popup.out')).map((el) => el.dataset.step));
  const expectStep = async (want, what) => {
    try {
      await page.waitForFunction((w) => {
        const on = [...document.querySelectorAll('.next-step')].filter((el) => !el.closest('.popup.out'));
        return on.length === 1 && (!w || on[0].dataset.step === w);
      }, want, { timeout: 3000 });
    } catch { throw new Error(`${what}: next step ${JSON.stringify(await steps())}, expected exactly one${want ? ` (${want})` : ''}`); }
  };
  await page.goto(`${SITE}?clock=manual`); // the test steps the clock itself (P1-11)
  // the build it was given (P0-08): dev shows its badge with the commit on every screen, the release shows none
  {
    const build = await page.evaluate(async () => (await import('./src/build-info.js')).BUILD);
    if (build.channel !== CHANNEL) throw new Error(`expected the ${CHANNEL} build at ${SITE}, found ${build.channel}`);
    const badge = page.locator('.build-badge');
    if (CHANNEL === 'dev') {
      // P0-10: and the release it builds on, when the build found one
      const want = `dev · ${build.commit.slice(0, 7)}${build.base ? `, depois da ${build.base}` : ''}`;
      if ((await badge.textContent())?.trim() !== want) throw new Error(`the dev build badge says "${await badge.textContent()}", expected "${want}"`);
      if (await page.evaluate(() => window.__plantao.saveKey) === 'plantao.save.v1') throw new Error('the dev build would share the release save');
    } else {
      if (await badge.count()) throw new Error('the release build shows a dev badge');
      // existing players' progress lives under the historical key
      if (await page.evaluate(() => window.__plantao.saveKey) !== 'plantao.save.v1') throw new Error('the release build does not use the historical save key');
    }
  }
  // the menu states that the cases are AI-generated and links to the references table
  const refs = page.locator('.ai-notice a');
  if (!/docs\/REFERENCES\.md$/.test(await refs.getAttribute('href'))) throw new Error('menu notice does not link to docs/REFERENCES.md');
  if (await refs.getAttribute('target') !== '_blank' || !/noopener/.test(await refs.getAttribute('rel') || '')) throw new Error('references link must open in a new tab with rel=noopener');
  // private release (P0-04): not indexed, the approved notice on the first screen, the full text with the contact
  // channel in "Sobre o jogo", and "classificação de risco" with no Manchester in the help
  {
    if (await page.locator('meta[name="robots"]').getAttribute('content') !== 'noindex') throw new Error('the page has no robots noindex meta');
    const short = 'Jogo educativo com casos fictícios, para médicos e estudantes de medicina. Não é orientação médica.';
    if ((await page.locator('.menu .short-notice').textContent())?.trim() !== short) throw new Error('the menu does not show the short notice');
    await page.locator('.menu').getByRole('button', { name: 'Sobre o jogo' }).click();
    const about = page.locator('.modal-back.about');
    await about.waitFor();
    const text = await about.textContent();
    for (const want of ['Aviso', 'Plantão é um jogo educativo, feito para médicos e estudantes de medicina.', 'sem os fluxogramas do Sistema Manchester', 'Privacidade', 'O jogo não pede cadastro e não envia dados.', 'Contato:']) {
      if (!text.includes(want)) throw new Error(`"Sobre o jogo" lacks "${want}"`);
    }
    const issues = about.getByRole('link', { name: 'github.com/FilipeOliveira94/plantao/issues' });
    if (await issues.getAttribute('href') !== 'https://github.com/FilipeOliveira94/plantao/issues' || await issues.getAttribute('target') !== '_blank' || !/noopener/.test(await issues.getAttribute('rel') || '')) throw new Error('the issues contact link is wrong');
    if (await about.getByRole('link', { name: 'filipeoliveira94@hotmail.com' }).getAttribute('href') !== 'mailto:filipeoliveira94@hotmail.com') throw new Error('the email contact link is wrong');
    await page.keyboard.press('Escape');
    await page.locator('.menu').getByRole('button', { name: /Como jogar/ }).click();
    const help = await page.locator('.modal-back').textContent();
    if (/choosing wisely/i.test(help)) throw new Error('"Como jogar" must not say "Choosing Wisely" (P2-13)');
    if (!help.includes('classificação de risco') || help.includes('Manchester')) throw new Error('"Como jogar" must say "classificação de risco" without Manchester');
    if (!/satisfação com a espera mede só a espera/.test(help)) throw new Error('"Como jogar" must explain that satisfaction is about waiting (P1-15)');
    await page.keyboard.press('Escape');
    if (await page.locator('.modal-back').count()) throw new Error('a modal stayed open');
    console.log('✔ private release: noindex, short notice in the menu, "Sobre o jogo" with the contact channel, no Manchester in the help');
  }
  // version and release notes (P0-10). The version expected is the staged build-info.js's `version` (the tag a
  // release was built from), or, when it has none (a local run, dev), the newest entry of the staged changelog.
  {
    const { want, entries } = await page.evaluate(async () => {
      const { BUILD } = await import('./src/build-info.js');
      const { CHANGELOG } = await import('./src/data/changelog.js');
      return { want: BUILD.version ?? CHANGELOG[0].version, entries: CHANGELOG.map((e) => e.version) };
    });
    const label = page.locator('.menu .version-label');
    if ((await label.textContent())?.trim() !== want) throw new Error(`the home screen shows version "${await label.textContent()}", expected ${want}`);
    await page.locator('.menu').getByRole('button', { name: 'Sobre o jogo' }).click();
    if (!(await page.locator('.modal-back.about .about-version').textContent())?.includes(`Versão ${want}`)) throw new Error('"Sobre o jogo" does not show the version');
    await page.keyboard.press('Escape');
    const marks = page.locator('.menu .new-mark');
    if (await marks.count()) throw new Error('a first visit marks "Novidades" as new');
    // a player whose save predates the newest entry: the mark shows on the button and the label, once
    await page.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, JSON.stringify({ version: 5, xp: 10, tutorial: 'done', seenChangelog: v })), 'v0.0.1');
    await page.reload();
    await page.waitForSelector('.menu');
    if (await marks.count() !== 2) throw new Error(`after an update, ${await marks.count()} "novo" marks instead of 2`);
    await label.click();
    const list = page.locator('.modal-back.changelog-modal');
    await list.waitFor();
    const shown = await list.locator('.changelog-entry').evaluateAll((els) => els.map((el) => el.dataset.version));
    if (JSON.stringify(shown) !== JSON.stringify(entries)) throw new Error(`"Novidades" lists ${shown}, expected ${entries}`);
    if (!(await list.textContent()).includes('Novidades') || !(await list.locator('li').count())) throw new Error('"Novidades" shows no notes');
    if (await marks.count()) throw new Error('the "novo" mark stays after opening "Novidades"');
    await page.keyboard.press('Escape');
    if (!await page.evaluate(() => document.activeElement?.classList.contains('version-label'))) throw new Error('closing "Novidades" does not give the focus back to the version label');
    await page.reload();
    await page.waitForSelector('.menu');
    if (await marks.count()) throw new Error('the "novo" mark came back after a reload');
    await page.locator('.menu').getByRole('button', { name: /Novidades/ }).click();
    await list.waitFor();
    await page.keyboard.press('Escape');
    await page.evaluate(() => localStorage.removeItem(window.__plantao.saveKey));
    await page.reload();
    await page.waitForSelector('.menu');
    console.log(`✔ version ${want} on the home screen and in "Sobre o jogo"; "Novidades" lists ${entries.length} releases; the "novo" mark shows once after an update`);
  }
  // requested features (PLT-110): the menu's "Sugestões" lists every entry of the data file, grouped by status, and
  // the request link opens the feature-request issue form, which labels it, with the version prefilled
  {
    const { FEATURES } = await page.evaluate(() => import('./src/data/features.js').then((m) => ({ FEATURES: m.FEATURES })));
    await page.locator('.menu').getByRole('button', { name: /Sugestões/ }).click();
    const list = page.locator('.modal-back.features-modal');
    await list.waitFor();
    const shown = await list.locator('.feature').evaluateAll((els) => els.map((el) => Number(el.dataset.issue)).sort((a, b) => a - b));
    const want = FEATURES.map((f) => f.issue).sort((a, b) => a - b);
    if (JSON.stringify(shown) !== JSON.stringify(want)) throw new Error(`"Sugestões" lists ${shown}, expected ${want}`);
    const href = new URL(await list.locator('a.feature-request').getAttribute('href'));
    if (!href.pathname.endsWith('/issues/new') || href.searchParams.get('template') !== 'feature-request.yml' || !href.searchParams.get('version')) throw new Error(`the request link is ${href}`);
    if (!(await list.getByText('Sugerir uma funcionalidade').isVisible())) throw new Error('the request button is not visible');
    if (await list.locator('[data-status="done"]').count()) throw new Error('"Sugestões" lists shipped features');
    await page.keyboard.press('Escape');
    await list.waitFor({ state: 'detached' });
    console.log(`✔ "Sugestões" lists ${shown.length} features and links a prefilled feature request`);
  }
  // guided first shift (P2-04): a fresh save offers it inline; it follows the next step with a coach card, holds the
  // clock while the coach is up, pays the case's XP on the first run only, and can be skipped and replayed from the menu
  {
    const coach = page.locator('.popup.coach:not(.out)');
    const coachSays = async (re, what) => {
      try { await page.waitForFunction((src) => new RegExp(src).test(document.querySelector('.popup.coach:not(.out) .coach-text')?.textContent ?? ''), re.source, { timeout: 3000 }); }
      catch { throw new Error(`tutorial ${what}: coach says "${await coach.locator('.coach-text').textContent().catch(() => '')}", expected ${re}`); }
    };
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem(window.__plantao.saveKey) || '{}'));
    if (!(await page.locator('.tutorial-offer').count())) throw new Error('a fresh save does not offer the guided first shift');
    await page.locator('.tutorial-offer').getByRole('button', { name: 'Começar tutorial' }).click();
    await page.waitForSelector('.game');
    const setup = await page.evaluate(() => { const s = window.__plantao.shift; return { unit: s.unit.id, cases: s.encounters.map((e) => e.c.id), events: s.pendingEvents.length, strong: document.body.classList.contains('tutorial') }; });
    if (JSON.stringify(setup) !== JSON.stringify({ unit: 'ubs-recife', cases: ['im-cystitis'], events: 0, strong: true })) throw new Error(`tutorial setup ${JSON.stringify(setup)}`);
    await expectStep('call', 'tutorial start');
    await coachSays(/primeiro plantão/, 'start');
    if (!/classificação de risco: vermelho/.test(await coach.locator('.coach-text').textContent())) throw new Error('the first tutorial card must say "classificação de risco" without Manchester');
    if (!await page.locator('.game .shift-notice').isVisible()) throw new Error('the guided shift does not show the short notice');
    if (SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: `${SHOTS}/20a-tutorial-call.png` }); }
    // the clock holds while the coach is up: real time does not reach the shift
    const held = await page.evaluate(() => { const before = window.__plantao.shift.clock; window.__plantao.clock.step(60000); return { paused: window.__plantao.clock.paused, moved: window.__plantao.shift.clock - before }; });
    if (!held.paused || held.moved !== 0) throw new Error(`tutorial clock not held: ${JSON.stringify(held)}`);
    await page.locator('[data-step=call]').click();
    await expectStep('tab:triage', 'tutorial triage');
    await coachSays(/triagem/, 'triage');
    await page.getByRole('tab', { name: /Anamnese/ }).click();
    await expectStep('tab:history', 'tutorial anamnese');
    await coachSays(/Anamnese/, 'anamnese');
    await page.locator('.pane .opt').first().click();
    await expectStep('tab:physical', 'tutorial physical');
    await coachSays(/Exame físico/, 'physical');
    const before = await page.evaluate(() => window.__plantao.shift.clock);
    await page.getByRole('tab', { name: /Exame físico/ }).click();
    await page.locator('.pane .opt').first().click();
    // the guided shift opens the Exames tab before the decision (P2-13)
    await expectStep('tab:tests', 'tutorial tests');
    await coachSays(/aba Exames/, 'tests');
    await page.getByRole('tab', { name: /Exames/ }).click();
    // on the tab, lab and imaging ask for a working hypothesis (bedside tests do not); otherwise the decision is next
    await expectStep(null, 'tutorial on the Exames tab');
    const onTests = await page.evaluate(() => document.querySelector('.next-step')?.dataset.step);
    if (!['hypothesis', 'decide'].includes(onTests)) throw new Error(`tutorial on the Exames tab: next step ${onTests}`);
    await coachSays(/beira de leito/, 'on the Exames tab');
    await page.getByRole('tab', { name: /Exame físico/ }).click();
    await expectStep('decide', 'tutorial decide');
    await coachSays(/tempo real/, 'decide');
    await coachSays(/aba "Decisão"/, 'decide names the tab');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/20b-tutorial-decide.png` });
    // actions still cost clock time
    if (await page.evaluate(() => window.__plantao.shift.clock) <= before) throw new Error('tutorial actions did not move the clock');
    await page.locator('[data-step=decide]').click();
    await expectStep('finish', 'tutorial finish');
    await coachSays(/hipótese diagnóstica/, 'finish');
    const xp0 = await page.evaluate(() => window.__plantao.state.xp);
    const d = await page.evaluate(() => { const c = window.__plantao.shift.current.c; return { dx: c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: c.conduct.options.find((o) => o.kind === 'correct').id }; });
    await page.locator(`input[name=dx][value="${d.dx}"]`).check();
    await page.locator(`input[name=cd][value="${d.cd}"]`).check();
    await page.locator('[data-step=finish]').click();
    await expectStep('finish-confirm', 'tutorial finish confirmation');
    if (!/não pode ser reaberto/.test(await page.locator('.modal-back.confirm-finish .coach-note').textContent())) throw new Error('the finish confirmation has no tutorial prompt');
    await page.locator('[data-step=finish-confirm]').click();
    await page.waitForSelector('.modal-back.feedback');
    await expectStep('feedback-next', 'tutorial feedback');
    // a modal hides the coach and carries the tutorial text itself
    if (await coach.isVisible()) throw new Error('the coach should hide while the feedback modal is open');
    if (!/sobe de nível/.test(await page.locator('.modal-back.feedback .coach-note').textContent())) throw new Error('the feedback does not explain XP on the first run');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/20c-tutorial-feedback.png` });
    const paid = await page.evaluate(() => ({ xp: window.__plantao.state.xp, pts: window.__plantao.shift.results[0].result.points }));
    let sv = await saved();
    if (paid.xp !== xp0 + paid.pts || sv.xp !== paid.xp || sv.tutorial !== 'done') throw new Error(`tutorial first run: ${JSON.stringify({ xp0, ...paid, saved: sv })}`);
    if (sv.shifts !== 0 || Object.keys(sv.cases).length || sv.badges.length || sv.states.length) throw new Error(`the tutorial must pay XP only: ${JSON.stringify(sv)}`);
    // the optional case rating (PLT-109): nothing chosen at first, a labelled group of 5 stars; a low rating points at
    // the existing report link (no second link), a higher one stops; the keyboard works; one screen saves one line
    const rating = page.locator('.modal-back.feedback .case-rating');
    const rate = async () => rating.evaluate((el) => ({
      pressed: [...el.querySelectorAll('.rate-star')].map((b) => b.getAttribute('aria-pressed')).join(''),
      labels: [...el.querySelectorAll('.rate-star')].map((b) => b.getAttribute('aria-label')).join('|'),
      group: document.getElementById(el.querySelector('[role=group]').getAttribute('aria-labelledby'))?.textContent,
      stars: !el.querySelector('.rate-stars').hidden, change: !el.querySelector('.rate-change').hidden, clear: !el.querySelector('.rate-clear').hidden,
      low: !el.querySelector('.rate-low').hidden, links: el.querySelectorAll('a').length,
      hl: document.querySelector('.modal-back.feedback .report-case').classList.contains('highlight'),
      status: el.querySelector('.rate-status').textContent,
    }));
    let rt = await rate();
    if (rt.pressed !== 'falsefalsefalsefalsefalse' || rt.labels !== '1 estrela|2 estrelas|3 estrelas|4 estrelas|5 estrelas' || !/Avalie este caso/.test(rt.group)
      || !rt.stars || rt.change || rt.low || rt.hl || rt.clear || rt.status) throw new Error(`rating row before rating: ${JSON.stringify(rt)}`);
    await rating.getByRole('button', { name: '2 estrelas' }).click();
    rt = await rate();
    if (rt.pressed !== 'falsetruefalsefalsefalse' || !rt.low || !rt.hl || rt.links || !rt.clear || rt.status !== 'Sua avaliação: 2 de 5') throw new Error(`a 2-star rating: ${JSON.stringify(rt)}`);
    await rating.getByRole('button', { name: '4 estrelas' }).focus();
    await page.keyboard.press('Enter');
    rt = await rate();
    const today = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
    if (rt.pressed !== 'falsefalsefalsetruefalse' || rt.low || rt.hl || !await page.locator('.modal-back.feedback').isVisible()) throw new Error(`a 4-star rating by keyboard: ${JSON.stringify(rt)}`);
    if (JSON.stringify((await saved()).ratings) !== JSON.stringify({ 'im-cystitis': [{ stars: 4, at: today }] })) throw new Error(`rating not saved as one line: ${JSON.stringify((await saved()).ratings)}`);
    await page.locator('[data-step=feedback-next]').click();
    await page.waitForSelector('.modal-back.summary');
    await expectStep('summary-menu', 'tutorial summary');
    if (!/Tutorial concluído[\s\S]*🧭 Tutorial do menu/.test(await page.locator('.modal-back.summary').textContent())) throw new Error('the tutorial summary does not say it is done and how to replay it');
    if (await page.evaluate(() => window.__plantao.state.xp) !== paid.xp) throw new Error('the tutorial summary paid a closing bonus');
    // Splins (P2-20): shown, explained, never spent or gained in the tutorial
    const tsp = await page.evaluate(() => { const s = window.__plantao.shift; return { left: s.splins, max: s.maxSplins, log: s.splinLog.length, label: document.querySelector('.topbar .chip.splins')?.getAttribute('aria-label') }; });
    if (tsp.left !== tsp.max || tsp.log || tsp.label !== `Splins: ${tsp.max} de ${tsp.max}`) throw new Error(`the tutorial changed its Splins: ${JSON.stringify(tsp)}`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/20d-tutorial-summary.png` });
    await page.locator('[data-step=summary-menu]').click();
    await page.waitForSelector('.menu');
    if (await coach.count() || await page.evaluate(() => document.body.classList.contains('tutorial'))) throw new Error('coach or strong highlight left on in the menu');
    // a reload no longer offers it; the menu button replays it, and a replay pays nothing
    await page.reload();
    if (await page.locator('.tutorial-offer').count()) throw new Error('the tutorial is offered again after it was done');
    await page.getByRole('button', { name: '🧭 Tutorial' }).click();
    await page.waitForSelector('.game');
    if (await page.evaluate(() => window.__plantao.tutorial?.firstRun) !== false) throw new Error('a replay should not count as the first run');
    await page.locator('[data-step=call]').click();
    await page.locator('[data-step="tab:triage"]').waitFor();
    await page.getByRole('tab', { name: /Decisão/ }).click();
    await page.locator(`input[name=dx][value="${d.dx}"]`).check();
    await page.locator(`input[name=cd][value="${d.cd}"]`).check();
    await page.locator('[data-step=finish]').click();
    await page.locator('[data-step=finish-confirm]').click(); // finishing asks for confirmation (P1-08)
    await page.waitForSelector('.modal-back.feedback');
    if (!/não dá XP/.test(await page.locator('.modal-back.feedback .coach-note').textContent())) throw new Error('the replay feedback does not say it pays no XP');
    // after the reload the case shows its past rating with "Mudar"; a change adds a line; "Limpar" takes back only that line
    rt = await rate();
    const dmy = today.split('-').reverse().join('/');
    if (rt.stars || !rt.change || rt.clear || rt.status !== `Sua avaliação: 4 de 5 · em ${dmy}`) throw new Error(`past rating after reload: ${JSON.stringify(rt)}`);
    await rating.getByRole('button', { name: 'Mudar' }).click();
    rt = await rate();
    if (!rt.stars || rt.change || rt.pressed !== 'falsefalsefalsefalsefalse' || !await page.evaluate(() => document.activeElement?.matches('.case-rating .rate-star'))) throw new Error(`"Mudar": ${JSON.stringify(rt)}`);
    await rating.getByRole('button', { name: '5 estrelas' }).click();
    if (JSON.stringify((await saved()).ratings['im-cystitis']) !== JSON.stringify([{ stars: 4, at: today }, { stars: 5, at: today }])) throw new Error(`a changed rating should add a line: ${JSON.stringify((await saved()).ratings)}`);
    await rating.getByRole('button', { name: 'Limpar' }).click();
    rt = await rate();
    if (rt.stars || !rt.change || rt.clear || rt.status !== `Sua avaliação: 4 de 5 · em ${dmy}`) throw new Error(`"Limpar" should go back to the past rating: ${JSON.stringify(rt)}`);
    if (JSON.stringify((await saved()).ratings['im-cystitis']) !== JSON.stringify([{ stars: 4, at: today }])) throw new Error(`"Limpar" should remove only this screen's line: ${JSON.stringify((await saved()).ratings)}`);
    if (!await page.evaluate(() => document.activeElement?.matches('.case-rating .rate-change'))) throw new Error('"Limpar" dropped the keyboard focus');
    if ((await saved()).xp !== paid.xp) throw new Error('a tutorial replay paid XP');
    // skip mid-shift from the coach card: back to the menu; a finished tutorial stays done
    await page.locator('[data-step=feedback-next]').click();
    await page.waitForSelector('.modal-back.summary');
    await page.locator('.modal-back.summary').getByRole('button', { name: 'Começar um plantão aqui' }).click();
    await page.waitForSelector('.game');
    if (await coach.count() || await page.evaluate(() => document.body.classList.contains('tutorial') || window.__plantao.tutorial || window.__plantao.shift.encounters.length < 2)) throw new Error('"Começar um plantão aqui" did not start a normal shift');
    await page.getByRole('button', { name: 'Sair do plantão' }).click();
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
    await page.getByRole('button', { name: '🧭 Tutorial' }).click();
    await coach.waitFor();
    // "Pular tutorial" is a quiet link that asks first (P2-13): "Continuar tutorial" keeps the coach, "Sair do tutorial" leaves
    const skipBtn = coach.getByRole('button', { name: 'Pular tutorial' });
    if (!await skipBtn.evaluate((b) => b.classList.contains('ghost') && !b.classList.contains('primary'))) throw new Error('"Pular tutorial" must look like a secondary action');
    await skipBtn.click();
    if (!/🧭 Tutorial do menu/.test(await page.locator('.modal-back.confirm-skip').textContent())) throw new Error('the skip confirmation does not say how to replay the tutorial');
    // the focus starts on the safe choice, and Escape gives it back to the skip link
    if (await page.evaluate(() => document.activeElement?.textContent) !== 'Continuar tutorial') throw new Error('the skip confirmation must focus "Continuar tutorial"');
    await page.keyboard.press('Escape');
    if (await page.evaluate(() => document.activeElement?.textContent) !== 'Pular tutorial') throw new Error('closing the skip confirmation lost the focus');
    await skipBtn.click();
    await page.locator('.modal-back.confirm-skip').getByRole('button', { name: 'Continuar tutorial' }).click();
    await coach.waitFor();
    if (!await page.evaluate(() => !!window.__plantao.tutorial)) throw new Error('"Continuar tutorial" ended the tutorial');
    await skipBtn.click();
    await page.locator('.modal-back.confirm-skip').getByRole('button', { name: 'Sair do tutorial' }).click();
    await page.waitForSelector('.menu');
    if (await page.locator('.modal-back').count()) throw new Error('skipping the tutorial left a modal open');
    if ((await saved()).tutorial !== 'done') throw new Error('skipping a replay downgraded the tutorial state');
    // a fresh save: "Pular" on the offer, and "Pular tutorial" mid-shift, both save 'skipped'
    await page.evaluate(() => localStorage.removeItem(window.__plantao.saveKey));
    await page.reload();
    await page.locator('.tutorial-offer').getByRole('button', { name: 'Pular' }).click();
    if (await page.locator('.tutorial-offer').count() || (await saved()).tutorial !== 'skipped') throw new Error('"Pular" did not dismiss the offer');
    await page.evaluate(() => localStorage.removeItem(window.__plantao.saveKey));
    await page.reload();
    await page.locator('.tutorial-offer').getByRole('button', { name: 'Começar tutorial' }).click();
    await coach.getByRole('button', { name: 'Pular tutorial' }).click();
    await page.locator('.modal-back.confirm-skip').getByRole('button', { name: 'Sair do tutorial' }).click();
    await page.waitForSelector('.menu');
    sv = await saved();
    if (sv.tutorial !== 'skipped' || sv.xp !== 0) throw new Error(`"Pular tutorial" mid-shift: ${JSON.stringify(sv)}`);
    // a normal shift has no coach and the calm highlight
    await page.locator('.unit').first().click();
    await startSupervised(page);
    if (await coach.count() || await page.evaluate(() => document.body.classList.contains('tutorial'))) throw new Error('a normal shift shows the tutorial coach');
    if ((await page.locator('.game .shift-notice').textContent())?.trim() !== 'Jogo educativo com casos fictícios, para médicos e estudantes de medicina. Não é orientação médica.') throw new Error('a normal shift does not show the short notice');
    await page.getByRole('button', { name: 'Sair do plantão' }).click();
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
    await page.waitForSelector('.menu');
    console.log('✔ guided first shift: offered on a fresh save, coach follows each step, clock held, XP on the first run only, skip and replay');
  }

  {
    // scene hotspots (P2-08): the door calls, the patient opens the exam by region, the computer opens the tests;
    // the waiting room seats the queue in triage colors. Hotspots cost what their buttons cost: opening is free.
    // A seeded shift with no events, so the arrivals are the same on every run and no event changes the hint (#157).
    await page.locator('.unit').first().click();
    await page.evaluate((seed) => window.__plantao.seedNextShift(seed), SHIFT_SEED);
    await startSupervised(page);
    await page.evaluate(() => { window.__plantao.shift.pendingEvents = []; });
    for (let i = 0; i < 30 && await page.evaluate(() => window.__plantao.shift.queue().length < 3 && window.__plantao.shift.upcoming().length); i++) {
      await page.evaluate(() => window.__plantao.clock.step(50000));
      for (const later of await page.locator('.popup:not(.out) [data-step=later]').all()) await later.click().catch(() => {});
    }
    await page.waitForTimeout(300);
    const wr = await page.evaluate(async () => {
      const { TRIAGE } = await import('./src/data/catalog.js');
      return { seated: document.querySelector('.waiting-canvas').dataset.seated, queue: window.__plantao.shift.queue().map((e) => TRIAGE[e.c.triage.priority].color).join(' ') };
    });
    if (!wr.queue.includes(' ') || wr.seated !== wr.queue) throw new Error(`waiting room ${wr.seated} != queue ${wr.queue}`);
    const door = page.locator('[data-hotspot=door]');
    const first = await page.evaluate(() => window.__plantao.shift.queue()[0].c.patient.name);
    if (!(await door.getAttribute('aria-label')).includes(`Chamar ${first}`) || !/Não gasta tempo/.test(await door.locator('.hs-label').textContent())) throw new Error(`door label: ${await door.getAttribute('aria-label')}`);
    if (!await door.evaluate((b) => b.classList.contains('hs-hint'))) throw new Error('the door does not mirror the "call" next step');
    await door.hover();
    if (!await door.locator('.hs-label').isVisible()) throw new Error('hovering the door shows no label');
    // Tab reaches the hotspots from the top bar
    await page.locator('.topbar .music-vol input').focus();
    let reached = null;
    for (let i = 0; i < 6 && !reached; i++) { await page.keyboard.press('Tab'); reached = await page.evaluate(() => document.activeElement?.dataset.hotspot ?? null); }
    if (reached !== 'door') throw new Error(`Tab from the top bar reached ${reached}, not the door`);
    await page.keyboard.press('Enter');
    if (await page.evaluate(() => window.__plantao.shift.current?.c.patient.name) !== first) throw new Error('the door did not call the first patient');
    const patient = page.locator('[data-hotspot=patient]');
    await patient.waitFor({ state: 'visible' });
    if (await door.getAttribute('aria-disabled') !== 'true' || !/ocupado/.test(await door.getAttribute('aria-label'))) throw new Error('the door is not unavailable with a patient in the room');
    await door.click({ force: true });
    if (!await door.evaluate((b) => b.classList.contains('show')) || !await door.locator('.hs-label').isVisible()) throw new Error('tapping the unavailable door shows no reason');
    const clock0 = await page.evaluate(() => window.__plantao.shift.clock);
    await patient.click();
    const menu = page.locator('.region-menu');
    await menu.waitFor();
    const regions = await page.evaluate(async () => { const { regionsFor } = await import('./src/game/regions.js'); const e = window.__plantao.shift.current; return regionsFor(e.c, e.examined).map((g) => g.id); });
    const items = await menu.locator('.region-item').evaluateAll((els) => els.map((e) => e.dataset.region));
    if (JSON.stringify(items) !== JSON.stringify(regions)) throw new Error(`region menu ${items} != ${regions}`);
    if (!/não gasta tempo[\s\S]*Cada item examinado gasta tempo da consulta/.test(await menu.textContent())) throw new Error('the region menu does not state its cost');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    if (await menu.count() || await page.evaluate(() => document.activeElement?.dataset.hotspot) !== 'patient') throw new Error('Escape did not close the region menu back to the patient');
    await patient.click();
    await menu.locator('.region-item').last().click();
    if (!/Exame físico/.test(await page.locator('.tab.active').textContent())) throw new Error('a region did not open the Exame físico tab');
    if (!await page.locator(`.pane .region-group[data-region-group="${regions.at(-1)}"]`).isVisible()) throw new Error('the tab does not show the chosen region group');
    const computer = page.locator('[data-hotspot=computer]');
    const compLabel = await computer.locator('.hs-label').textContent();
    if (!/Cada pedido gasta tempo da consulta/.test(compLabel)) throw new Error(`computer label: ${compLabel}`);
    await computer.click();
    if (!/Exames/.test(await page.locator('.tab.active').textContent())) throw new Error('the computer did not open the Exames tab');
    if (await page.locator('.hx-panel').count() && !/Registre a hipótese/.test(compLabel)) throw new Error('the computer does not say the hypothesis unlocks lab and imaging');
    if (await page.evaluate(() => window.__plantao.shift.clock) !== clock0) throw new Error('opening from the hotspots moved the clock');
    await page.getByRole('button', { name: 'Sair do plantão' }).click();
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
    await page.waitForSelector('.menu');
    console.log(`✔ scene hotspots: door calls (Tab + Enter), reason on tap, region menu (${items.join(', ')}), computer opens tests, waiting room seats ${wr.seated.split(' ').length}`);
  }
  // career screen and locked unit cards, at three points of the track
  const career = async (xp) => {
    await page.evaluate((v) => { localStorage.setItem(window.__plantao.saveKey, JSON.stringify({ xp: v })); }, xp);
    await page.reload();
    await page.getByRole('button', { name: /Carreira/ }).click();
    const rows = page.locator('.career-level');
    const out = { count: await rows.count(), rows: [] };
    for (let i = 0; i < out.count; i++) {
      const r = rows.nth(i);
      out.rows.push({ cls: await r.getAttribute('class'), text: await r.innerText(), bar: await r.getByRole('progressbar').count() });
    }
    await page.locator('.modal-back').click({ position: { x: 5, y: 5 } });
    return out;
  };
  const state = (row) => row.cls.split(' ').find((c) => ['reached', 'current', 'locked'].includes(c));
  let c = await career(0);
  if (c.count !== 10) throw new Error(`career screen shows ${c.count} levels, expected 10`);
  if (!/Acadêmico\(a\)/.test(c.rows[0].text) || !/Professor\(a\)/.test(c.rows[9].text)) throw new Error('the ladder must run from Acadêmico(a) to Professor(a)');
  if (state(c.rows[0]) !== 'current' || !c.rows[0].bar) throw new Error('at 0 XP level 1 must be current with a progress bar');
  if (state(c.rows[1]) !== 'locked' || !/faltam 1000 XP/.test(c.rows[1].text)) throw new Error(`level 2 at 0 XP: ${c.rows[1].text}`);
  if (!/Hospital Geral Pedra Lilás/.test(c.rows[1].text) || !/Hospital Infantil Bosque Sereno/.test(c.rows[1].text)) throw new Error('level 2 must list the two units it unlocks');
  // every level from 2 on unlocks something (PLT-31); goal units show the goal with its progress
  if (c.rows.some((r) => /Nenhum desbloqueio/.test(r.text))) throw new Error('a level still says it unlocks nothing');
  if (!/UPA 24h Vento Leste/.test(c.rows[3].text)) throw new Error(`level 4 must list its unit: ${c.rows[3].text}`);
  if (!/Hospital Geral Areia Dourada.*Conclua 3 plantões em UPA \(0\/3\)/s.test(c.rows[4].text)) throw new Error(`level 5 must list its unit with the goal: ${c.rows[4].text}`);
  if (await page.locator('.career-notice').count()) throw new Error('a fresh career must not get the career notice');
  const lockedCard = page.locator('.unit.locked').first();
  const lockedText = await lockedCard.innerText();
  if (!/Nível 2 · Interno\(a\)/.test(lockedText) || !/faltam 1000 XP/.test(lockedText) || !(await lockedCard.getByRole('progressbar').count())) throw new Error(`locked card lacks requirement or progress: ${lockedText}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/00-locked-cards.png` });
  c = await career(3000);
  if (c.rows.slice(0, 2).some((r) => state(r) !== 'reached') || state(c.rows[2]) !== 'current' || !c.rows[2].bar) throw new Error('at 3000 XP levels 1-2 must be reached and level 3 current');
  if (!/faltam 1500 XP/.test(c.rows[3].text)) throw new Error(`level 4 at 3000 XP: ${c.rows[3].text}`);
  c = await career(32000);
  if (c.rows.slice(0, 9).some((r) => state(r) !== 'reached') || state(c.rows[9]) !== 'current' || !/Nível máximo/.test(c.rows[9].text)) throw new Error('at 32000 XP levels 1-9 must be reached and level 10 current at max');
  // past the top level (PLT-64): a bar toward the next distinction and the XP to go
  if (!/nenhuma distinção ainda/.test(c.rows[9].text) || !/faltam 8000 XP para a distinção 1/.test(c.rows[9].text) || !c.rows[9].bar) throw new Error(`top level at 32000 XP: ${c.rows[9].text}`);
  c = await career(45000);
  if (!/Nível máximo · ⭐ Distinção 1/.test(c.rows[9].text) || !/faltam 3000 XP para a distinção 2/.test(c.rows[9].text) || !c.rows[9].bar) throw new Error(`top level at 45000 XP: ${c.rows[9].text}`);
  // a save from before the 10-title ladder (P3-12): the XP stays, the menu says once how the title changed
  // and which unit closed again; "Entendi" clears it for good
  await page.evaluate(() => { localStorage.setItem(window.__plantao.saveKey, JSON.stringify({ version: 3, xp: 1234, tutorial: 'done' })); });
  await page.reload();
  const notice = (await page.locator('.career-notice').textContent().catch(() => '')) ?? '';
  if (!/Residente R2 \(nível 3 de 8\) para Interno\(a\) \(nível 2 de 10\)/.test(notice) || !/1234 XP/.test(notice)
    || !/volta a abrir no nível 3 · Residente R1 \(faltam 1266 XP\)/.test(notice)) throw new Error(`career notice: "${notice}"`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/00-career-notice.png` });
  await page.locator('.career-notice').getByRole('button', { name: 'Entendi' }).click();
  await page.reload();
  if (await page.locator('.career-notice').count() || await page.evaluate(() => window.__plantao.state.careerNotice) !== null) throw new Error('the career notice came back after "Entendi"');
  // unlock every unit for the test
  await page.evaluate(() => { localStorage.setItem(window.__plantao.saveKey, JSON.stringify({ xp: 3000 })); });
  await page.reload();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/01-menu.png` });

  // save: the menu says progress lives in this browser; the v1 seed above was migrated
  if (!/só neste navegador/.test(await page.locator('.save-notice').textContent())) throw new Error('menu misses the browser-only save notice');
  if (await page.evaluate(() => window.__plantao.state.version) !== SAVE_VERSION) throw new Error(`v1 save was not migrated to version ${SAVE_VERSION}`);
  // export as a code, reset, import the code back
  await page.getByRole('button', { name: /Exportar progresso/ }).click();
  const code = await page.locator('.modal .save-code').inputValue();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/01b-export.png` });
  await page.getByRole('button', { name: 'Fechar' }).click();
  await page.getByRole('button', { name: 'Zerar progresso' }).click();
  await page.getByRole('button', { name: 'Zerar', exact: true }).click();
  if (await page.evaluate(() => window.__plantao.state.xp) !== 0) throw new Error('reset did not clear XP');
  // a bad code is rejected and changes nothing
  await page.getByRole('button', { name: /Importar progresso/ }).click();
  await page.locator('.modal .save-code').fill('bm90IGEgc2F2ZQ==');
  await page.getByRole('button', { name: 'Ler código' }).click();
  if (!/não é um progresso/.test(await page.locator('.modal .import-error').textContent())) throw new Error('bad import code shows no error');
  if (await page.evaluate(() => window.__plantao.state.xp) !== 0) throw new Error('bad import changed the progress');
  await page.locator('.modal .save-code').fill(code);
  await page.getByRole('button', { name: 'Ler código' }).click();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/01c-import.png` });
  await page.getByRole('button', { name: 'Substituir' }).click();
  if (await page.evaluate(() => window.__plantao.state.xp) !== 3000) throw new Error('import did not restore XP');
  await page.reload();
  if (await page.evaluate(() => JSON.parse(localStorage.getItem(window.__plantao.saveKey)).xp) !== 3000) throw new Error('imported progress was not saved');
  // export as a file
  await page.getByRole('button', { name: /Exportar progresso/ }).click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Baixar plantao-progresso-/ }).click()]);
  if (!/^plantao-progresso-\d{4}-\d{2}-\d{2}\.json$/.test(dl.suggestedFilename())) throw new Error(`export file name: ${dl.suggestedFilename()}`);
  await page.getByRole('button', { name: 'Fechar' }).click();
  // import the downloaded file over a reset progress
  const file = await dl.path();
  await page.getByRole('button', { name: 'Zerar progresso' }).click();
  await page.getByRole('button', { name: 'Zerar', exact: true }).click();
  await page.getByRole('button', { name: /Importar progresso/ }).click();
  await page.locator('.modal input[type=file]').setInputFiles(file);
  await page.getByRole('button', { name: 'Substituir' }).click();
  if (await page.evaluate(() => window.__plantao.state.xp) !== 3000) throw new Error('file import did not restore XP');
  console.log('✔ save: notice, migration, export and import (file, code), bad code');

  // the open units at this XP (level 3); later units (PLT-31) reuse these types and case pools, which the unit tests
  // cover for every unit (test-case-pools, test-clock)
  const units = await page.$$eval('.unit:not(.locked)', (els) => els.length);
  let reportChecked = false;
  let tabsChecked = false;
  let menuChecked = false;
  let talkChecked = false;
  let musicChecked = false;
  let shuffledSeen = 0;
  let roomWaitSeen = false;
  let criticalChecked = false;
  for (let u = 0; u < units; u++) {
    await page.locator('.unit:not(.locked)').nth(u).click();
    const specs = await page.locator('.spec').count();
    for (let s = 0; s < specs; s++) {
      await page.locator('.spec').nth(s).click();
      await startSupervised(page);
      // music: the unit's track (and weather) plays during the shift, and the slider sets and saves the volume
      const mus = await page.evaluate(() => ({ playing: window.__plantao.music, expected: window.__plantao.shift.unit.music }));
      if (!mus.expected?.track || mus.playing?.track !== mus.expected.track || mus.playing.weather !== (mus.expected.weather ?? null)) throw new Error(`music ${JSON.stringify(mus.playing)} != ${JSON.stringify(mus.expected)}`);
      if (!musicChecked) {
        musicChecked = true;
        await page.locator('.topbar .music-vol input').fill('20');
        const vol = await page.evaluate(() => JSON.parse(localStorage.getItem(window.__plantao.saveKey)).settings.musicVolume);
        if (vol !== 0.2) throw new Error(`music volume not saved: ${vol}`);
      }
      let guard = 0;
      while (guard++ < 60) {
        const done = await page.evaluate(() => window.__plantao.shift?.done);
        if (done) break;
        // call the next patient or wait
        const call = page.locator('.qcard button:not([disabled])').first();
        if (await call.count()) await call.click();
        else {
          const wait = page.getByRole('button', { name: /Aguardar próximo/ });
          if (await wait.count()) { await wait.click(); continue; }
        }
        const enc = await page.evaluate(() => window.__plantao.shift?.current?.c.id);
        if (!enc) continue;
        await expectStep(null, `${enc} called`);
        if (!tabsChecked) {
          // chart tabs name their state: only the opening tab has been seen
          tabsChecked = true;
          const labels = await page.$$eval('.tab', (els) => els.map((e) => e.getAttribute('aria-label')));
          if (!/já vista/.test(labels[0]) || labels.slice(1).some((l) => !/não aberta/.test(l))) throw new Error(`unexpected tab states: ${labels}`);
        }
        // ask a few questions and do one physical exam item
        await page.getByRole('tab', { name: /Anamnese/ }).click();
        for (let i = 0; i < 4; i++) {
          const opt = page.locator('.pane .opt').first();
          if (await opt.count()) await opt.click();
          if (!talkChecked && i === 0) {
            // dialogue on the stage: the question in the doctor's balloon, the answer in the patient side's, no transcript in the chart
            talkChecked = true;
            const exp = await page.evaluate(() => { const e = window.__plantao.shift.current; const l = e.log.filter((x) => x.kind === 'q').at(-1); const sp = e.speakerFor(l.a); return { q: l.q, a: sp.text, who: sp.name }; });
            const got = await page.evaluate(() => {
              const b = (w) => document.querySelector(`.talk .balloon[data-who=${w}]`);
              const stage = document.querySelector('.talk').getBoundingClientRect();
              const inside = (el) => { const r = el.getBoundingClientRect(); return r.left >= stage.left && r.right <= stage.right && r.top >= stage.top && r.bottom <= stage.bottom; };
              return { q: b('doctor').querySelector('.text').textContent, a: b('pt').querySelector('.text').textContent, who: b('pt').querySelector('.who').textContent, dim: b('doctor').classList.contains('old'), inside: inside(b('doctor')) && inside(b('pt')) };
            });
            if (got.q !== exp.q || got.a !== exp.a || got.who !== exp.who) throw new Error(`stage dialogue ${JSON.stringify(got)} != ${JSON.stringify(exp)}`);
            if (!got.dim) throw new Error('the question balloon should be dimmed once the answer arrives');
            if (!got.inside) throw new Error('a balloon is outside the stage');
            if (await page.locator('.pane .chat, .pane .msg').count()) throw new Error('the chart still shows a transcript');
            if (!/Já perguntado \(1\)/.test(await page.locator('.pane details.asked summary').textContent())) throw new Error('missing "Já perguntado (1)"');
          }
        }
        await page.getByRole('tab', { name: /Exame físico/ }).click();
        const p = page.locator('.pane .opt').first();
        if (await p.count()) await p.click();
        if (u === 0 && s === 0 && SHOTS) await page.screenshot({ path: `${SHOTS}/02-atendimento.png` });
        if (!criticalChecked && await page.evaluate(() => !!window.__plantao.shift.current.c.timeCritical)) {
          // the critical-window chip counts consultation time, thinking included (P1-12)
          criticalChecked = true;
          await page.evaluate(async () => { const { REAL_SECONDS_PER_MINUTE } = await import('./src/game/time.js'); window.__plantao.clock.step(2 * REAL_SECONDS_PER_MINUTE * 1000); });
          const exp = await page.evaluate(() => { const e = window.__plantao.shift.current; return { pct: Math.round((e.minutesSpent / e.c.timeCritical.minutes) * 100), thinking: e.time.thinking }; });
          const chip = await page.locator('.chart .critical-chip').textContent();
          if (exp.thinking < 2 || chip !== `⏱ Janela crítica: ${exp.pct}%`) throw new Error(`critical chip "${chip}" does not count thinking: ${JSON.stringify(exp)}`);
          console.log(`✔ critical-window chip counts thinking: ${chip}`);
        }
        if (!menuChecked) {
          menuChecked = true;
          // test menu: groups start collapsed, search is accent-insensitive and opens the matching group
          await page.getByRole('tab', { name: /Exames/ }).click();
          if (await page.locator('.test-cat[open]').count()) throw new Error('test groups should start collapsed');
          await page.locator('.test-search').fill('GLICEMIA');
          const hits = await page.locator('.test-cat[open] .opt').allTextContents();
          if (hits.length !== 1 || !/Glicemia capilar/.test(hits[0])) throw new Error(`test search failed: ${hits}`);
          await page.locator('.test-search').fill('bioquimica');
          if (!(await page.locator('.test-cat[open] summary', { hasText: 'Bioquímica' }).count())) throw new Error('category search did not open Bioquímica');
          await page.locator('.test-search').fill('');
          // ordering a point-of-care test costs 1 consultation minute; the result comes after its duration
          const before = await page.evaluate(() => window.__plantao.shift.current.minutesSpent);
          await page.locator('.test-search').fill('glicemia capilar');
          await page.locator('.test-cat[open] .opt').first().click();
          const after = await page.evaluate(() => { const s = window.__plantao.shift; const r = s.current.requested.get('capillary_glucose'); return { spent: s.current.minutesSpent, wait: r.readyAt - s.clock }; });
          if (after.spent !== before + 1 || after.wait <= 0) throw new Error(`test order cost: ${JSON.stringify({ before, ...after })}`);
          if (!/Tempo de consulta\s*\d+% do alvo/.test(await page.locator('.topbar .clock-wrap .consult-chip').textContent())) throw new Error('chart does not show consultation time against its target');
          // PLT-140: waiting in the room for a quick test is consultation time, minute for minute
          const now = () => page.evaluate(() => { const s = window.__plantao.shift; return { clock: s.clock, tests: s.current.time.tests, spent: s.current.minutesSpent }; });
          const w0 = await now();
          await page.getByRole('button', { name: /Aguardar aqui/ }).click();
          // a patient arriving during the wait stops it, and the card offers to wait on
          const keep = page.locator('.popup:not(.out) [data-step=keep-waiting]');
          while (await keep.count()) { await keep.first().click(); await page.waitForTimeout(400); }
          const w1 = await now();
          const counted = w1.tests - w0.tests;
          if (counted <= 0 || counted !== w1.clock - w0.clock || w1.spent - w0.spent !== counted) throw new Error(`waiting in the room for a quick test should count on the consultation: ${JSON.stringify({ w0, w1 })}`);
          if (!(await page.locator('.exam-row', { hasText: 'Glicemia capilar' }).getByText('Liberado').count())) throw new Error('point-of-care result not ready after waiting in the room');
          await page.locator('.test-search').fill('');
        }
        // correct decision
        await page.getByRole('tab', { name: /Decisão/ }).click();
        // pick the correct options by id, never by position: the options are shuffled
        const correct = await page.evaluate(() => {
          const e = window.__plantao.shift.current;
          return { dx: e.c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: e.c.conduct.options.find((o) => o.kind === 'correct').id, fileOrder: e.dxOptions.every((o, i) => o.id === e.c.diagnosis.options[i].id) && e.cdOptions.every((o, i) => o.id === e.c.conduct.options[i].id) };
        });
        const renderedOrder = () => page.evaluate(() => ['dx', 'cd'].map((n) => [...document.querySelectorAll(`input[name=${n}]`)].map((el) => el.value).join()).join('|'));
        const rendered = await renderedOrder();
        const expected = await page.evaluate(() => { const e = window.__plantao.shift.current; return [e.dxOptions, e.cdOptions].map((l) => l.map((o) => o.id).join()).join('|'); });
        if (rendered !== expected) throw new Error(`options render out of the encounter's order: ${rendered} vs ${expected}`);
        if (!correct.fileOrder) shuffledSeen++;
        await page.locator(`input[name=dx][value="${correct.dx}"]`).check();
        await page.locator(`input[name=cd][value="${correct.cd}"]`).check();
        // switching tabs re-renders the chart; the order must stay the same
        await page.getByRole('tab', { name: /Triagem/ }).click();
        await page.getByRole('tab', { name: /Decisão/ }).click();
        if (await renderedOrder() !== rendered) throw new Error('option order changed on re-render');
        if (!(await page.locator(`input[name=dx][value="${correct.dx}"]`).isChecked())) throw new Error('diagnosis choice lost on re-render');
        await reassessIfNeeded(page);
        await page.getByRole('button', { name: /Finalizar atendimento/ }).click();
        await page.locator('[data-step=finish-confirm]').click(); // finishing asks for confirmation (P1-08)
        await page.waitForSelector('.modal');
        {
          // feedback shows where the consultation went, as shares of the target (never minutes), the room
          // timeline in clock times, and the queue's cost as one line per affected patient
          const tb = await page.evaluate(() => {
            const { enc: e, result: r } = window.__plantao.shift.results.at(-1);
            const txt = (k) => document.querySelector(`.modal .time-breakdown [data-k=${k}]`)?.textContent || '';
            const pc = (k) => Number(/(\d+)%/.exec(txt(k))?.[1]);
            return { r: { time: r.time, spent: r.minutesSpent, target: r.consultTarget, paid: r.queuePaid.length, waits: e.roomWaits.length },
              q: pc('questions'), p: pc('physical'), o: pc('orders'), th: pc('thinking'), te: pc('tests'), total: txt('total'), timeline: txt('timeline'), queue: txt('queue'),
              items: document.querySelectorAll('.modal .queue-paid li').length, mins: /\d+ min/.test(document.querySelector('.modal .time-breakdown').textContent) };
          });
          const { time: t, target } = tb.r;
          const pct = (m) => Math.round((m / target) * 100);
          if (tb.q !== pct(t.questions) || tb.p !== pct(t.physical) || tb.o !== pct(t.orders) || tb.th !== pct(t.thinking) || (t.tests ? tb.te !== pct(t.tests) : !Number.isNaN(tb.te)) || t.questions + t.physical + t.orders + t.thinking + t.tests !== tb.r.spent) throw new Error(`time breakdown parts: ${JSON.stringify(tb)}`);
          if (!tb.total.includes(`${pct(tb.r.spent)}% do tempo-alvo`)) throw new Error(`time breakdown total: ${JSON.stringify(tb)}`);
          if (tb.mins) throw new Error(`time breakdown shows minutes: ${JSON.stringify(tb)}`);
          if (!/consultório \d\d:\d\d–\d\d:\d\d/.test(tb.timeline) || (tb.r.waits > 0) !== /aguardando resultado/.test(tb.timeline)) throw new Error(`timeline: ${JSON.stringify(tb)}`);
          if (!/O que a fila pagou/.test(tb.queue) || tb.items !== tb.r.paid || (tb.r.paid === 0) !== /ninguém passou/.test(tb.queue)) throw new Error(`queue cost: ${JSON.stringify(tb)}`);
          if (tb.r.waits > 0) roomWaitSeen = true;
        }
        if (!reportChecked) {
          // feedback links to a prefilled GitHub issue with the case id and the answer given
          reportChecked = true;
          const a = page.locator('.modal .report-case a');
          const url = new URL(await a.getAttribute('href'));
          if (url.origin + url.pathname !== 'https://github.com/FilipeOliveira94/plantao/issues/new') throw new Error(`report link points elsewhere: ${url}`);
          const title = url.searchParams.get('title'), body = url.searchParams.get('body');
          const ids = await page.evaluate(() => { const { enc: e } = window.__plantao.shift.results.at(-1); return [e.c.diagnosis.options.find((o) => o.kind === 'correct').id, e.c.conduct.options.find((o) => o.kind === 'correct').id]; });
          if (!title.includes(enc) || !body.includes(`\`${enc}\``) || ids.some((id) => !body.includes(`\`${id}\``))) throw new Error(`report link misses the case or answer: ${title}\n${body}`);
          if (await a.getAttribute('target') !== '_blank' || !/noopener/.test(await a.getAttribute('rel') || '')) throw new Error('report link must open in a new tab with rel=noopener');
        }
        if (u === 0 && s === 0 && guard < 3 && SHOTS) await page.screenshot({ path: `${SHOTS}/03-feedback.png` });
        // every answer here is right: the reveal's stamp shows (P2-17), and closing does not wait for the reveal
        if (!await page.locator('.modal .stamp').count()) throw new Error('a right answer shows no "Diagnóstico certeiro!" stamp');
        await page.locator('.modal .btn.primary').click();
        await page.waitForTimeout(150);
        const st = await page.evaluate(() => ({ n: window.__plantao.shift.streak(), chip: document.querySelector('.topbar .chip.streak')?.textContent ?? null }));
        if ((st.n >= 2) !== (st.chip != null) || (st.chip != null && st.chip !== `🔥 ${st.n}`)) throw new Error(`streak chip: ${JSON.stringify(st)}`);
      }
      await page.waitForSelector('text=Fim de plantão', { timeout: 3000 });
      if (await page.locator('.modal li.unseen').count()) throw new Error(`focused play left patients unseen in unit ${u} · specialty ${s}`);
      if (u === units - 1 && SHOTS) await page.screenshot({ path: `${SHOTS}/04-fim.png` });
      console.log(`✔ unit ${u} · specialty ${s}`);
      await page.getByRole('button', { name: /Voltar ao menu/ }).click();
      if (await page.evaluate(() => window.__plantao.music)) throw new Error('music still playing on the menu');
      await page.locator('.unit:not(.locked)').nth(u).click();
    }
  }
  if (!reportChecked) throw new Error('report link was never checked');
  if (!tabsChecked) throw new Error('tab states were never checked');
  if (!menuChecked) throw new Error('test menu was never checked');
  if (!criticalChecked) throw new Error('no time-critical case was played');
  if (!shuffledSeen) throw new Error('answer options were never shuffled in any encounter');
  console.log(`✔ options shuffled in ${shuffledSeen} encounters`);
  if (!roomWaitSeen) throw new Error('no feedback showed a wait for a result in the room');
  console.log('✔ feedback time breakdown matches the encounter, in shares and clock times');
  // the same seed gives the same option order
  const sameSeed = await page.evaluate(async () => {
    const { Shift } = await import('./src/game/shift.js');
    const { UNITS } = await import('./src/data/catalog.js');
    const order = () => new Shift({ unit: UNITS[0], specialty: UNITS[0].specialties[0], seed: 42 }).encounters.map((e) => [...e.dxOptions, ...e.cdOptions].map((o) => o.id).join()).join('|');
    return order() === order();
  });
  if (!sameSeed) throw new Error('option order is not deterministic for a fixed seed');
  // consultation time budget: the focused path costs nothing, asking everything is penalized and capped,
  // and the old efficiency bonus is gone
  const budget = await page.evaluate(async () => {
    const { Encounter, consultTarget, focusedMinutes, OVERTIME_CAP } = await import('./src/game/encounter.js');
    const { CASES } = await import('./src/data/cases/index.js');
    const bad = [];
    for (const c of CASES) {
      const pick = { diagnosisId: c.diagnosis.options.find((o) => o.kind === 'correct').id, conductId: c.conduct.options.find((o) => o.kind === 'correct').id, now: 0 };
      const focused = new Encounter(c, c.settings[0]);
      const keyQ = new Set(); const add = (q) => { if (q && !keyQ.has(q.id)) { keyQ.add(q.id); add(c.questions.find((x) => x.id === q.requires)); } };
      c.questions.filter((q) => q.key).forEach(add);
      // ask prerequisites first
      for (const q of c.questions) if (keyQ.has(q.id)) focused.ask(q.id);
      c.physical.filter((p) => p.key).forEach((p) => focused.examine(p.id));
      Object.entries(c.exams || {}).filter(([, e]) => e.relevance === 'key' && !e.brought).forEach(([id]) => focused.request(id, 0));
      const f = focused.score(pick);
      if (focused.minutesSpent !== focusedMinutes(c)) bad.push(`${c.id}: focused path ${focused.minutesSpent} min, helper says ${focusedMinutes(c)}`);
      if (f.lines.some((l) => /tempo-alvo|eficiente/.test(l.label))) bad.push(`${c.id}: focused path penalized: ${f.lines.map((l) => l.label)}`);
      const all = new Encounter(c, c.settings[0]);
      for (let i = 0; i < 3; i++) c.questions.forEach((q) => { if (!q.requires || all.asked.has(q.requires)) all.ask(q.id); });
      c.physical.forEach((p) => all.examine(p.id));
      const line = all.score(pick).lines.find((l) => /tempo-alvo/.test(l.label));
      const over = all.minutesSpent - consultTarget(c);
      if (over > 0 && (!line || line.v !== -Math.min(OVERTIME_CAP, 2 * over))) bad.push(`${c.id}: ${all.minutesSpent} min vs ${consultTarget(c)}: ${JSON.stringify(line)}`);
    }
    return bad;
  });
  if (budget.length) throw new Error(budget.join('\n'));
  console.log('✔ consultation budget: focused paths free, overtime penalized and capped');
  // arrivals: same seed, same schedule; 5 patients (PICU 4) or the whole pool, spread over the arrival window
  const arrivals = await page.evaluate(async () => {
    const { Shift, ARRIVAL_WINDOW, PATIENTS_PER_SHIFT } = await import('./src/game/shift.js');
    const { UNITS } = await import('./src/data/catalog.js');
    const { casesFor } = await import('./src/data/cases/index.js');
    const bad = [];
    for (const unit of UNITS) for (const specialty of unit.specialties) {
      const times = (seed) => new Shift({ unit, specialty, seed, completedCases: { any: 1 } }).encounters.map((e) => e.arrivedAt);
      const a = times(7), want = Math.min(PATIENTS_PER_SHIFT[unit.type] ?? PATIENTS_PER_SHIFT.default, casesFor(specialty, unit.type).length);
      if (a.join() !== times(7).join()) bad.push(`${unit.id}/${specialty}: arrivals not deterministic`);
      if (a.length !== want) bad.push(`${unit.id}/${specialty}: ${a.length} patients, expected ${want}`);
      if (a[0] !== 0 || a.some((t, i) => i && (t <= a[i - 1] || t > ARRIVAL_WINDOW))) bad.push(`${unit.id}/${specialty}: arrivals ${a}`);
    }
    return bad;
  });
  if (arrivals.length) throw new Error(arrivals.join('\n'));
  // the shift has an end: after 19:00 (the fictitious 12-hour clock) no one else is called, the patient in the room can be finished,
  // and patients left unseen are listed in the summary and cost XP from the closing bonus
  await page.locator('.unit').first().click();
  await page.locator('.spec').first().click();
  await startSupervised(page);
  if (!/fim 19:00/.test(await page.locator('.clock').textContent())) throw new Error('top bar does not show the end of the shift');
  // mount() skips empty children: no stray "null" where the clock-jump chip is absent
  if (/\bnull\b|\bfalse\b/.test(await page.locator('.topbar').textContent())) throw new Error(`top bar shows a stray null or false: ${await page.locator('.topbar').textContent()}`);
  await page.locator('.qcard button:not([disabled])').first().click();
  // the others arrive just before the end, so none leaves unseen and the coordinator never takes the shift (P2-20)
  const xpBefore = await page.evaluate(() => {
    const s = window.__plantao.shift;
    for (const e of s.encounters) if (e !== s.current) e.arrivedAt = Math.max(e.arrivedAt, s.endsAt - 1);
    s.advance(s.endsAt - s.clock);
    return window.__plantao.state.xp;
  });
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  await page.locator('.pane .opt').first().click(); // any action re-renders and announces the end
  await page.getByText(/fim do turno/).first().waitFor();
  if (await page.locator('.qcard button:not([disabled])').count()) throw new Error('a patient can still be called after the end of the shift');
  const endCase = await page.evaluate(() => { const s = window.__plantao.shift; return { dx: s.current.c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: s.current.c.conduct.options.find((o) => o.kind === 'correct').id, unseen: s.encounters.length - 1 }; });
  await page.getByRole('tab', { name: /Decisão/ }).click();
  await page.locator(`input[name=dx][value="${endCase.dx}"]`).check();
  await page.locator(`input[name=cd][value="${endCase.cd}"]`).check();
  await reassessIfNeeded(page);
  // P1-15: a shift-wide badge the player does not own yet is withheld while patients are unseen, and the summary says why
  await page.evaluate(() => { const b = window.__plantao.state.badges; b.splice(0, b.length, ...b.filter((id) => id !== 'primum_non_nocere')); });
  await page.getByRole('button', { name: /Finalizar atendimento/ }).click();
  await page.locator('[data-step=finish-confirm]').click(); // finishing asks for confirmation (P1-08)
  await page.waitForSelector('.modal');
  await page.locator('.modal .btn.primary').click();
  await page.waitForSelector('text=Fim de plantão', { timeout: 3000 });
  const blockedNote = await page.locator('.modal .blocked-badges').textContent();
  if (!blockedNote.includes(`Primum non nocere: não liberada, ${endCase.unseen} paciente${endCase.unseen > 1 ? 's ficaram' : ' ficou'} sem atendimento.`)) throw new Error(`unexpected blocked-badge note: ${blockedNote}`);
  if (await page.evaluate(() => window.__plantao.state.badges.includes('primum_non_nocere'))) throw new Error('primum_non_nocere unlocked with patients unseen');
  if (!/Mede só a espera/.test(await page.locator('.modal li.satisfaction-note').textContent())) throw new Error('the summary does not explain that satisfaction is about waiting');
  const closing = await page.locator('.modal li.closing-bonus').textContent();
  if (!/Bônus de fechamento \(1\/1 caso resolvido; após descontos, mínimo 0\)/.test(closing)) throw new Error(`unexpected closing bonus line: ${closing}`);
  const listed = await page.locator('.modal li.unseen').count();
  if (listed !== endCase.unseen) throw new Error(`summary lists ${listed} unseen patients, expected ${endCase.unseen}`);
  const penaltyLine = await page.locator('.modal li', { hasText: 'Pacientes sem atendimento' }).textContent();
  if (!penaltyLine.includes(`(${endCase.unseen})`) || !penaltyLine.includes(`-${30 * endCase.unseen}`)) throw new Error(`unexpected penalty line: ${penaltyLine}`);
  if (await page.evaluate(() => window.__plantao.state.xp) < xpBefore) throw new Error('XP went down at the end of the shift');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/06-fim-com-pendentes.png` });
  console.log(`✔ shift end: ${endCase.unseen} unseen patients listed`);
  await page.getByRole('button', { name: /Voltar ao menu/ }).click();
  // real-time clock (P1-11): stepped real time moves the clock and, with a patient in the room, the consultation;
  // the pause screen, the feedback modal and a blocking popup hold it, and it runs again once each one closes
  {
    await page.locator('.unit').first().click();
    await page.locator('.spec').first().click();
    await startSupervised(page);
    const step = (ms) => page.evaluate((v) => {
      const s = window.__plantao.shift;
      const before = { clock: s.clock, spent: s.current?.minutesSpent ?? 0 };
      window.__plantao.clock.step(v);
      return { clock: s.clock - before.clock, spent: (s.current?.minutesSpent ?? 0) - before.spent, label: document.querySelector('.clock').textContent, chip: document.querySelector('.consult-chip')?.textContent ?? null };
    }, ms);
    const idle = await step(25000); // 2.5 internal minutes: the half minute carries over
    if (idle.clock !== 2 || idle.spent !== 0 || !idle.label.startsWith('07:08')) throw new Error(`real time with the room free: ${JSON.stringify(idle)}`);
    if ((await step(5000)).clock !== 1) throw new Error('the half minute of real time did not carry over');
    // a tick swaps only the clock face: the volume slider keeps the focus
    await page.locator('.topbar input[type=range]').focus();
    await step(10000);
    if (!(await page.locator('.topbar input[type=range]').evaluate((el) => el === document.activeElement))) throw new Error('a clock tick took the focus off the volume slider');
    await page.locator('.qcard button:not([disabled])').first().click();
    await page.getByRole('tab', { name: /Exames/ }).click();
    const search = page.locator('.test-search');
    await search.fill('ecg');
    const chip0 = await page.locator('.consult-chip').textContent();
    const think = await step(20000);
    if (think.clock !== 2 || think.spent !== 2 || think.chip === chip0) throw new Error(`thinking in the room: ${JSON.stringify(think)} (chip was ${chip0})`);
    if (await search.inputValue() !== 'ecg' || !(await search.evaluate((el) => el === document.activeElement))) throw new Error('a clock tick reset the test search box');
    // pause screen: an opaque overlay; Escape resumes
    await page.getByRole('button', { name: /Pausar/ }).click();
    await page.waitForSelector('.modal-back.paused');
    if ((await step(30000)).clock !== 0) throw new Error('the clock ran on the pause screen');
    // the music pauses with the clock and comes back on continue (P2-15)
    if (await page.evaluate(() => window.__plantao.music)) throw new Error('the music plays on the pause screen');
    await page.keyboard.press('Escape');
    if (await page.locator('.modal-back.paused').count()) throw new Error('Escape did not close the pause screen');
    if (!(await page.evaluate(() => window.__plantao.music))) throw new Error('the music did not resume after the pause screen');
    if ((await step(10000)).clock !== 1) throw new Error('the clock did not resume after the pause screen');
    // a blocking popup holds the clock until it closes
    await page.evaluate(async () => { const { popup } = await import('./src/ui/popup.js'); window.__p = popup(document.createTextNode('teste'), { blocking: true, actions: [{ label: 'Ok' }] }); });
    if ((await step(30000)).clock !== 0) throw new Error('the clock ran under a blocking popup');
    await page.keyboard.press('Escape');
    if ((await step(10000)).clock !== 1) throw new Error('the clock did not resume after the blocking popup');
    // feedback holds it; the breakdown shows the thinking share
    const ids = await page.evaluate(() => { const e = window.__plantao.shift.current; return [e.c.diagnosis.options.find((o) => o.kind === 'correct').id, e.c.conduct.options.find((o) => o.kind === 'correct').id, e.time.thinking]; });
    if (ids[2] !== 4) throw new Error(`thinking minutes: ${ids[2]}, expected 4`); // 2 + 1 after the pause + 1 after the popup
    await page.getByRole('tab', { name: /Decisão/ }).click();
    await page.locator(`input[name=dx][value="${ids[0]}"]`).check();
    await page.locator(`input[name=cd][value="${ids[1]}"]`).check();
    await reassessIfNeeded(page);
    await page.getByRole('button', { name: /Finalizar atendimento/ }).click();
    await page.locator('[data-step=finish-confirm]').click(); // finishing asks for confirmation (P1-08)
    await page.waitForSelector('.modal .time-breakdown');
    if (!/Raciocínio\s*\d+%/.test(await page.locator('.modal .time-breakdown [data-k=thinking]').textContent())) throw new Error('breakdown has no thinking share');
    if ((await step(30000)).clock !== 0) throw new Error('the clock ran on the feedback screen');
    await page.locator('.modal .btn.primary').click();
    if ((await step(10000)).clock !== 1) throw new Error('the clock did not resume after the feedback');
    console.log('✔ real-time clock: ticks, thinking counts in the room, holds on pause, popup and feedback');
    await page.getByRole('button', { name: 'Sair do plantão' }).click();
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
  }
  // time on screen (P2-02): the queue's patience bars and the consultation bar drain as the clock runs, hovering an
  // action previews its cut and picking it takes that cut, an action shows its clock jump, and test bars fill up
  {
    await page.locator('.unit').first().click();
    await page.locator('.spec').first().click();
    await startSupervised(page);
    // a second patient waits from 07:00, so the queue has someone waiting while the first is seen
    await page.evaluate(() => { const e = window.__plantao.shift.encounters[1]; e.arrivedAt = 0; e._arrivalNotified = true; });
    const step = (ms) => page.evaluate((v) => window.__plantao.clock.step(v), ms);
    const width = (sel) => page.locator(sel).first().evaluate((el) => parseFloat(el.style.width));
    await step(10000);
    const patience = '.qcard .tbar.patience .fill';
    if (await page.locator('.qcard .tbar.patience').count() !== 2) throw new Error('queue cards have no patience bar');
    const p0 = await width(patience);
    await step(30000);
    const p1 = await width(patience);
    if (!(p1 < p0)) throw new Error(`patience bar did not drain: ${p0} -> ${p1}`);
    await page.locator('.qcard button:not([disabled])').first().click();
    if (await page.locator('.qcard .tbar.patience').count() !== 1) throw new Error('the patient still waiting lost the patience bar');
    const fill = '.consult-chip .tbar.consult .fill';
    const cut = '.consult-chip .tbar.consult .cut';
    if (await width(fill) !== 100) throw new Error('the consultation bar does not start full');
    await step(20000);
    const c1 = await width(fill);
    if (!(c1 < 100)) throw new Error(`the consultation bar did not drain while thinking: ${c1}`);
    await page.getByRole('tab', { name: /Anamnese/ }).click();
    const opt = page.locator('.pane .opt').first();
    await opt.hover();
    const preview = await width(cut);
    if (!(preview > 0)) throw new Error('hovering a question does not preview its cut');
    await page.mouse.move(2, 2);
    if (await width(cut) !== 0) throw new Error('the preview stays after the pointer leaves');
    await opt.hover();
    const before = { left: await width(fill), clock: await page.locator('.clock').evaluate((el) => el.firstChild.textContent) };
    await opt.click();
    const after = await width(fill);
    if (Math.abs(after - (before.left - preview)) > 0.2) throw new Error(`picking the question did not take the previewed cut: ${before.left} - ${preview} -> ${after}`);
    const jump = await page.locator('.clock-jump').textContent();
    if (!jump.startsWith(`${before.clock} → `) || !/→ \d\d:\d\d/.test(jump)) throw new Error(`no clock jump after the action: ${jump}`);
    if (/min/.test(jump)) throw new Error(`the clock jump shows minutes: ${jump}`);
    // a point-of-care test's bar fills toward its result
    await page.getByRole('tab', { name: /Exames/ }).click();
    await page.locator('.test-search').fill('a'); // opens every group with a match
    await page.locator('.test-cats .opt', { hasText: 'resultado na consulta' }).first().click();
    const exam = '.exam-row .tbar.exam .fill';
    if (await page.locator(exam).count() !== 1) throw new Error('the pending test has no progress bar');
    const e0 = await width(exam);
    await step(10000);
    if (!(await width(exam) > e0)) throw new Error('the test bar did not fill as the clock ran');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/06b-tempo-na-tela.png` });
    // the consultation timer (P2-15) sits in the middle of the top bar and turns amber, then red, as the target runs out
    const consultStage = () => page.locator('.topbar .consult-chip').evaluate((el) => ['calm', 'warn', 'over'].find((c) => el.classList.contains(c)));
    const centered = await page.locator('.topbar .clock-wrap').evaluate((el) => { const r = el.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2) < 2; });
    if (!centered) throw new Error('the consultation timer is not in the middle of the top bar');
    if (await consultStage() !== 'calm') throw new Error(`consultation timer stage at the start: ${await consultStage()}`);
    const setSpent = (f) => page.evaluate(async (frac) => {
      const { consultTarget } = await import('./src/game/encounter.js');
      const e = window.__plantao.shift.current;
      const d = Math.ceil(consultTarget(e.c, e.budgetScale) * frac) - e.minutesSpent;
      e.minutesSpent += d; e.time.thinking += d;
      window.__plantao.clock.step(0);
    }, f);
    await setSpent(0.8);
    await page.getByRole('tab', { name: /Anamnese/ }).click(); // any render picks the new time up
    await step(10000);
    if (await consultStage() !== 'warn') throw new Error(`consultation timer at 80% of the target: ${await consultStage()}`);
    await setSpent(1.2);
    await step(10000);
    if (await consultStage() !== 'over') throw new Error(`consultation timer past the target: ${await consultStage()}`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/06c-consulta-estourada.png` });
    console.log('✔ time on screen: patience and consultation bars drain, hover previews the cut, the action takes it and shows the clock jump');
    await page.getByRole('button', { name: 'Sair do plantão' }).click();
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
  }
  // fast-forward (P2-15): "Aguardar próximo" shows how far the clock went, under the clock, and the label outlasts the
  // card of the patient it brought in
  {
    await page.locator('.unit').first().click();
    await page.locator('.spec').first().click();
    await startSupervised(page);
    // nobody here yet and no random event: everyone arrives a few minutes in, the first one red so their card stays
    // up until answered
    await page.evaluate(() => {
      const s = window.__plantao.shift;
      s.pendingEvents.length = 0;
      s.encounters.forEach((e, i) => { e.arrivedAt = 3 + i; e._arrivalNotified = false; });
      const e = s.encounters[0];
      e.c = { ...e.c, triage: { ...e.c.triage, priority: 'red' } }; // a copy: the shared case data is untouched
    });
    await page.evaluate(() => window.__plantao.clock.step(10000)); // a tick redraws the queue
    await page.removeLocatorHandler(arrivalCard); // this check answers the card itself
    await page.locator('[data-step=wait-next]').click();
    const jump = (await page.locator('.clock-wrap .clock-jump').textContent()).trim();
    const to = await page.evaluate(() => window.__plantao.shift.clockLabel);
    if (!new RegExp(`^\\d\\d:\\d\\d → ${to}$`).test(jump) || jump.startsWith(to)) throw new Error(`no clock jump after the fast-forward: "${jump}" (clock ${to})`);
    await page.waitForSelector('.popup.arrival');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/06e-aguardar-proximo.png` });
    await page.waitForTimeout(5000); // longer than the label lasts on an uncovered screen
    if (!(await page.locator('.clock-jump').count())) throw new Error('the fast-forward label expired under the arrival card');
    await dismissArrival();
    await page.addLocatorHandler(arrivalCard, dismissArrival, { noWaitAfter: true });
    if (!(await page.locator('.clock-jump').count())) throw new Error('the fast-forward label went with the arrival card');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/06f-salto-do-relogio.png` });
    console.log('✔ fast-forward: the clock jump shows under the clock and outlasts the arrival card; pause stops the music');
    await page.getByRole('button', { name: 'Sair do plantão' }).click();
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
  }
  // waiting has consequences (P1-06): a green patient left waiting complains, then leaves unseen,
  // and the summary shows the departure and a lower satisfaction. UBS internal medicine always has a green case.
  // the green patient must wait while someone else is seen: restart until another patient is in the queue at 07:00
  for (let tries = 0; ; tries++) {
    await page.locator('.unit').first().click();
    await page.locator('.spec').first().click();
    await startSupervised(page);
    if (await page.evaluate(() => window.__plantao.shift.encounters.find((e) => e.arrivedAt === 0).c.triage.priority !== 'green')) break;
    if (tries >= 20) throw new Error('the green patient arrived first in 20 shifts');
    await reloadFresh(page);
  }
  const green = await page.evaluate(async () => {
    const { impatienceAt, leaveAt } = await import('./src/game/shift.js');
    const s = window.__plantao.shift;
    const g = s.encounters.find((e) => e.c.triage.priority === 'green');
    if (!g) return null;
    g.arrivedAt = 0; // waiting from 07:00
    // the others arrive just before the end, so nobody else leaves unseen: each departure costs a Splin, and at 0 the
    // coordinator would take the shift (P2-20, tested in splinsRun)
    for (const e of s.encounters) if (e !== g && e.arrivedAt > 0) e.arrivedAt = s.endsAt - 1;
    s.waitRnd = Object.assign(() => 0, { state: () => 0 }); // every impatient patient complains, so the toast is deterministic; state() for the autosave (P3-14)
    return { name: g.c.patient.name, impatientAt: impatienceAt('green'), leaveAt: leaveAt('green') };
  });
  if (!green) throw new Error('UBS internal medicine has no green patient');
  await page.locator('.qcard', { hasNotText: green.name }).locator('button:not([disabled])').first().click();
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  const askUntil = async (minute) => {
    await page.evaluate((m) => { const s = window.__plantao.shift; s.advance(m - 1 - s.clock); }, minute);
    await page.locator('.pane .opt').first().click(); // 2 game minutes: crosses the threshold through the UI
  };
  await askUntil(green.impatientAt);
  await page.locator('.toast', { hasText: /reclamar da demora|perguntou de novo/ }).first().waitFor();
  if (!await page.evaluate(() => window.__plantao.shift.encounters.find((e) => e.c.triage.priority === 'green').impatient)) throw new Error('green patient not impatient after its target + margin');
  await askUntil(green.leaveAt);
  await page.locator('.toast', { hasText: 'foi embora sem atendimento' }).first().waitFor();
  if (await page.locator('.qcard', { hasText: green.name }).count()) throw new Error('a patient who left is still in the queue');
  const waitCase = await page.evaluate(() => { const s = window.__plantao.shift; s.advance(s.endsAt - s.clock); return { dx: s.current.c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: s.current.c.conduct.options.find((o) => o.kind === 'correct').id, satisfaction: s.satisfaction }; });
  if (waitCase.satisfaction >= 100) throw new Error('satisfaction did not drop');
  await page.getByRole('tab', { name: /Decisão/ }).click();
  await page.locator(`input[name=dx][value="${waitCase.dx}"]`).check();
  await page.locator(`input[name=cd][value="${waitCase.cd}"]`).check();
  await reassessIfNeeded(page);
  await page.getByRole('button', { name: /Finalizar atendimento/ }).click();
  await page.locator('[data-step=finish-confirm]').click(); // finishing asks for confirmation (P1-08)
  await page.waitForSelector('.modal');
  await page.locator('.modal .btn.primary').click();
  await page.waitForSelector('text=Fim de plantão', { timeout: 3000 });
  const leftLine = await page.locator('.modal li.unseen.left', { hasText: green.name }).textContent();
  if (!leftLine.includes(green.name) || !/foi embora sem atendimento às \d\d:\d\d/.test(leftLine)) throw new Error(`unexpected departure line: ${leftLine}`);
  const satLine = await page.locator('.modal li.satisfaction').textContent();
  if (!satLine.includes(`Satisfação com a espera: ${waitCase.satisfaction}/100`) || !/impaciente/.test(satLine) || !/reclamaç/.test(satLine)) throw new Error(`unexpected satisfaction line: ${satLine}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/07-espera-satisfacao.png` });
  console.log(`✔ waiting: ${green.name} complained and left, satisfaction ${waitCase.satisfaction}/100`);
  await page.getByRole('button', { name: /Voltar ao menu/ }).click();
  // chart tab fixes (P2-14): ordering a test low in the list keeps the list where it was, "Expandir tudo / Recolher
  // tudo" is kept in the save and applies after a reload, and the "Ir para Decisão" button hides on Decisão
  {
    const startAndOpenTests = async () => {
      await page.locator('.unit').first().click();
      await page.locator('.spec').first().click();
      await startSupervised(page);
      await page.locator('.qcard button:not([disabled])').first().click();
      await page.getByRole('tab', { name: /Exames/ }).click();
    };
    await startAndOpenTests();
    if (await page.locator('.test-cat[open]').count()) throw new Error('P2-14: test groups should start collapsed on a fresh setting');
    if (await page.locator('.hx-panel').count()) {
      await page.locator('.hx-panel input[type=radio]').first().check();
      await page.locator('[data-step=hypothesis]').click();
    }
    await page.getByRole('button', { name: 'Expandir tudo' }).click();
    if (await page.locator('.test-cat:not([open])').count()) throw new Error('P2-14: "Expandir tudo" left a group closed');
    if (await page.evaluate(() => document.activeElement?.dataset.focus) !== 'expand-all') throw new Error('P2-14: "Expandir tudo" lost the focus');
    if (await page.evaluate(() => JSON.parse(localStorage.getItem(window.__plantao.saveKey)).settings.testsExpanded) !== true) throw new Error('P2-14: "Expandir tudo" not saved');
    // order the first test of the last group, scrolled into view low in the list
    const last = page.locator('.test-cat').last();
    const target = last.locator('.opt:not([disabled])').first();
    await target.scrollIntoViewIfNeeded();
    const summaryKey = await last.locator('summary').getAttribute('data-focus');
    const before = await page.evaluate((k) => { const p = document.getElementById('chart-panel'); const el = p.querySelector(`[data-focus="${k}"]`); return { top: p.scrollTop, y: el.getBoundingClientRect().top }; }, summaryKey);
    if (before.top < 50) throw new Error(`P2-14: the pane is not scrolled before the order: ${JSON.stringify(before)}`);
    await target.click();
    const after = await page.evaluate((k) => { const p = document.getElementById('chart-panel'); const el = p.querySelector(`[data-focus="${k}"]`); return { top: p.scrollTop, y: el?.getBoundingClientRect().top }; }, summaryKey);
    if (after.top === 0 || after.y == null || Math.abs(after.y - before.y) > 4) throw new Error(`P2-14: ordering a test moved the list: ${JSON.stringify({ before, after })}`);
    // the decision button hides on Decisão and comes back elsewhere
    if (!(await page.locator('[data-step=decide]').count())) throw new Error('P2-14: decision button missing on Exames');
    await page.getByRole('tab', { name: /Decisão/ }).click();
    if (await page.locator('[data-step=decide]').count()) throw new Error('P2-14: decision button shown on Decisão');
    // a reload keeps "Expandir tudo"; "Recolher tudo" is kept the same way
    await reloadFresh(page);
    await startAndOpenTests();
    if (!(await page.locator('.test-cat').count()) || await page.locator('.test-cat:not([open])').count()) throw new Error('P2-14: "Expandir tudo" did not survive a reload');
    await page.getByRole('button', { name: 'Recolher tudo' }).click();
    if (await page.locator('.test-cat[open]').count()) throw new Error('P2-14: "Recolher tudo" left a group open');
    await reloadFresh(page);
    await startAndOpenTests();
    if (await page.locator('.test-cat[open]').count()) throw new Error('P2-14: "Recolher tudo" did not survive a reload');
    if (!(await page.getByRole('button', { name: 'Expandir tudo' }).count())) throw new Error('P2-14: "Expandir tudo" label missing after collapse');
    await reloadFresh(page);
    console.log('✔ chart tabs (P2-14): ordering keeps the scroll, expand/collapse all survives a reload, no decision button on Decisão');
  }

  // arrival popups: non-urgent ones leave the game usable and "Depois" keeps the consultation;
  // red ones block, and "Atender agora" pauses the patient in the room with everything kept
  await page.removeLocatorHandler(arrivalCard);
  await page.locator('.unit').first().click();
  await page.locator('.spec').first().click();
  await startSupervised(page);
  await page.locator('.qcard button:not([disabled])').first().click();
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  await page.locator('.pane .opt').first().click();
  await page.getByRole('tab', { name: /Exames/ }).click();
  await page.locator('.test-search').fill('glicemia capilar');
  await page.locator('.test-cat[open] .opt').first().click();
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  // give the next arrivals known priorities (copies of the case, the shared data is untouched) and bring the first in
  const arr = await page.evaluate(() => {
    const s = window.__plantao.shift;
    const cur = s.current;
    const [green, red, yellow] = s.upcoming();
    const set = (e, priority, at) => { e.c = { ...e.c, triage: { ...e.c.triage, priority } }; e.arrivedAt = at; };
    set(green, 'green', s.clock + 1); set(red, 'red', s.clock + 30); set(yellow, 'yellow', s.clock + 60);
    s.advance(1);
    return { cur: cur.c.id, asked: [...cur.asked], tests: [...cur.requested.keys()], green: green.c.id, greenName: green.c.patient.name, greenAge: green.c.patient.age, greenComplaint: green.c.triage.complaint, red: red.c.id, redName: red.c.patient.name };
  });
  const nextQuestion = () => page.locator('.pane .opt').first().click(); // any clinical action announces arrivals
  await nextQuestion();
  await arrivalCard.waitFor();
  const greenText = await arrivalCard.innerText();
  if (![arr.greenName, arr.greenAge, arr.greenComplaint, 'Pouco urgente'].every((t) => greenText.includes(t))) throw new Error(`arrival popup misses triage, name, age or complaint: ${greenText}`);
  if (await page.locator('.popup-wrap.blocking').count()) throw new Error('a green arrival must not block the screen');
  await page.getByRole('tab', { name: /Exame físico/ }).click(); // the game stays usable under a non-blocking card
  if (SHOTS) { await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/08-chegada-verde.png` }); } // after the slide-in
  await arrivalCard.getByRole('button', { name: 'Depois' }).click();
  await arrivalCard.waitFor({ state: 'detached' });
  if (await page.evaluate(() => window.__plantao.shift.current?.c.id) !== arr.cur) throw new Error('"Depois" changed the patient in the room');
  // red arrival: blocking, then "Atender agora"
  await page.evaluate(() => { const s = window.__plantao.shift; s.advance(s.upcoming()[0].arrivedAt - s.clock); });
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  await nextQuestion();
  await page.locator('.popup-wrap.blocking .popup.arrival').waitFor();
  if (!(await arrivalCard.innerText()).includes(arr.redName)) throw new Error('red arrival popup shows the wrong patient');
  if (SHOTS) { await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/09-chegada-vermelha.png` }); } // after the slide-in
  await arrivalCard.getByRole('button', { name: 'Atender agora' }).click();
  const swapped = await page.evaluate((id) => {
    const s = window.__plantao.shift;
    const paused = s.encounters.find((e) => e.c.id === id);
    return { current: s.current?.c.id, status: paused.status, asked: paused.asked.size, tests: [...paused.requested.keys()], inQueue: s.queue().includes(paused) };
  }, arr.cur);
  if (swapped.current !== arr.red || swapped.status !== 'paused' || !swapped.inQueue) throw new Error(`"Atender agora" did not swap patients: ${JSON.stringify(swapped)}`);
  if (swapped.asked < arr.asked.length + 1 || arr.tests.some((t) => !swapped.tests.includes(t))) throw new Error(`paused patient lost progress: ${JSON.stringify({ arr, swapped })}`);
  if (!(await page.locator('.qcard', { hasText: /pausad/i }).count())) throw new Error('the queue does not show the paused patient');
  // a yellow arrival goes away on its own
  await page.evaluate(() => { const s = window.__plantao.shift; s.advance(s.upcoming()[0].arrivedAt - s.clock); });
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  await nextQuestion();
  await arrivalCard.waitFor();
  await arrivalCard.waitFor({ state: 'detached', timeout: 9000 });
  if (await page.evaluate(() => window.__plantao.shift.current?.c.id) !== arr.red) throw new Error('an ignored arrival changed the patient in the room');
  console.log('✔ arrival popups: details, non-blocking "Depois", auto-dismiss, red "Atender agora" pauses with progress kept');
  await page.locator('.topbar .btn.ghost').first().click(); // ←: leave the shift
  await page.getByRole('button', { name: 'Sair', exact: true }).click();
  // deterioration while waiting (P1-07): a test-only fixture case (tools/fixtures, never in CASES) is put in the live
  // queue from the test, so the shipped app has no hook for it. Left waiting past its point, the patient is reclassified:
  // the urgent card, the queue and the waiting room show the new color; the decision waits for the reassessment.
  {
    await page.locator('.unit').nth(1).click(); // UPA
    await page.locator('.spec').first().click();
    await page.evaluate((seed) => window.__plantao.seedNextShift(seed), SHIFT_SEED); // the same real cases every run (#157)
    await startSupervised(page);
    const fx = await page.evaluate(async () => {
      const { fixtureCase } = await import('/test-fixtures/deterioration-case.mjs');
      const { Encounter } = await import('./src/game/encounter.js');
      const { deteriorateAt } = await import('./src/game/deterioration.js');
      const s = window.__plantao.shift;
      s.pendingEvents = []; // no random event on this run (lesson L69)
      for (const e of s.upcoming()) e.arrivedAt = s.endsAt - 1;
      // the seed fixes today's draw, but a case added to the pool later could bring a path that worsens too and
      // opens its own card: take such cases out (lesson L72)
      s.encounters = s.encounters.filter((x) => !x.base.deterioration);
      const e = new Encounter(fixtureCase('orange'), s.unit.type);
      e.arrivedAt = s.clock;
      e._arrivalNotified = true;
      s.encounters.unshift(e);
      return { name: e.c.patient.name, at: s.clock + Math.floor(deteriorateAt('orange')) + 1 };
    });
    const per = 10000; // REAL_SECONDS_PER_MINUTE in ms
    await page.evaluate((ms) => window.__plantao.clock.step(ms), (fx.at - 1) * per);
    if (await page.evaluate(() => window.__plantao.shift.encounters[0].deterioratedAt) != null) throw new Error('the fixture patient worsened before the point');
    await page.evaluate((ms) => window.__plantao.clock.step(ms), per);
    await page.locator('.popup-wrap.blocking .popup.arrival').waitFor();
    const label = clockLabelAt(fx.at);
    const cardText = await arrivalCard.innerText();
    if (![fx.name, 'Piorou na espera', 'Emergência', label, 'Muito urgente', 'Reavaliação de teste'].every((t) => cardText.includes(t))) throw new Error(`worsening card misses the patient, the new label, the time or the note: ${cardText}`);
    const qcard = await page.locator('.qcard', { hasText: fx.name }).innerText();
    if (!qcard.includes('Emergência') || !qcard.includes(`Reclassificado(a) às ${label} (antes: Muito urgente)`)) throw new Error(`the queue card does not show the reclassification: ${qcard}`);
    if (!(await page.locator('.qcard').first().innerText()).includes(fx.name)) throw new Error('the worsened patient is not first in the queue');
    const seated = await page.evaluate(() => document.querySelector('.waiting-canvas')?.dataset.seated ?? '');
    if (!seated.split(' ').includes('#d93a3a')) throw new Error(`the waiting room does not seat the patient in red: ${seated}`);
    if (SHOTS) { await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/09b-piora-na-espera.png` }); }
    await arrivalCard.getByRole('button', { name: 'Atender agora' }).click();
    await page.locator('.popup-wrap').waitFor({ state: 'detached' }); // the card has slid out (screenshots below)
    if (await page.evaluate(() => window.__plantao.shift.current?.c.patient.name) !== fx.name) throw new Error('"Atender agora" did not bring the worsened patient in');
    await expectStep('tab:triage', 'worsened patient just called');
    const note = await page.locator('.pane .reassess-note').innerText();
    if (!note.includes(`Reclassificação de risco às ${label}`) || !note.includes('Muito urgente → Emergência')) throw new Error(`the triage tab does not show the reclassification: ${note}`);
    if (!(await page.locator('.pane .vitals').innerText()).includes('80/50')) throw new Error('the triage tab does not show the vital signs of the reassessment');
    await page.getByRole('tab', { name: /Decisão/ }).click();
    await expectStep('tab:physical', 'decision tab before the reassessment');
    if (!(await page.locator('[data-step=finish]').isDisabled())) throw new Error('the decision can be finished before the reassessment');
    const lock = await page.locator('.pane .reassess-lock').innerText();
    if (!/piorou na espera/.test(lock) || !lock.includes('Pele')) throw new Error(`the locked decision does not say why: ${lock}`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/09c-reavaliar.png` });
    await page.getByRole('tab', { name: /Exame físico/ }).click();
    await expectStep('reassess', 'physical exam tab before the reassessment');
    await page.locator('[data-step=reassess]').click();
    if (!(await page.locator('.pane .finding', { hasText: 'Pele de teste depois da piora' }).count())) throw new Error('the reassessment does not show the worsened finding');
    await page.getByRole('tab', { name: /Decisão/ }).click();
    if (await page.locator('.pane .reassess-lock').count() || await page.locator('[data-step=finish]').isDisabled()) throw new Error('the decision is still locked after the reassessment');
    await page.locator('input[name=dx][value="dx_b"]').check();
    await page.locator('input[name=cd][value="cd_b"]').check();
    await page.locator('[data-step=finish]').click();
    await page.locator('.modal-back.confirm-finish').getByRole('button', { name: /Confirmar/ }).click();
    const fb = await page.locator('.modal-back.feedback').innerText();
    if (!fb.includes(`Piorou na espera: reclassificado(a) às ${label}`) || !fb.includes('Diagnóstico correto') || !fb.includes('Texto de ensino de teste da piora')) throw new Error(`the feedback does not score or explain the worsened case: ${fb}`);
    await page.locator('[data-step=feedback-next]').click();
    console.log(`✔ deterioration: reclassified at ${label}, urgent card, queue and waiting room in red, decision locked until reassessed, scored on the worsened case`);
    await page.locator('.topbar .btn.ghost').first().click(); // ←: leave the shift
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
  }
  // the real paths (P1-07): each case left waiting is reclassified red, and after the reassessment the path's answers
  // are the right ones
  const realPaths = [
    { id: 'im-dengue-warning-signs', vital: '108/92', item: 'Estado geral e hidratação', finding: 'tempo de enchimento capilar 4 s', dx: 'dengue_d', cd: 'expansao', teach: '20 mL/kg em até 20 minutos' },
    { id: 'peds-gastroenteritis-plan-b', vital: '176 bpm', item: 'Pulso e enchimento capilar', finding: 'Pulso fraco, difícil de palpar', dx: 'gea_c', cd: 'plano_c', teach: '30 mL/kg em 30 minutos' },
    { id: 'peds-asthma', vital: '88%', item: 'Estado geral', finding: 'fala só palavras soltas', dx: 'asma_grave', cd: 'saba_ipra', teach: 'brometo de ipratrópio' },
  ];
  for (const rp of realPaths) {
    await page.locator('.unit').nth(1).click(); // UPA
    await page.locator('.spec').first().click();
    await page.evaluate((seed) => window.__plantao.seedNextShift(seed), SHIFT_SEED); // the same real cases every run (#157)
    await startSupervised(page);
    const dg = await page.evaluate(async (id) => {
      const { CASES } = await import('./src/data/cases/index.js');
      const { Encounter } = await import('./src/game/encounter.js');
      const { deteriorateAt } = await import('./src/game/deterioration.js');
      const s = window.__plantao.shift;
      s.pendingEvents = []; // no random event on this run (lesson L69)
      for (const e of s.upcoming()) e.arrivedAt = s.endsAt - 1;
      // seeded, but a case added to the pool later could bring a path that worsens too: take them out (lesson L72)
      s.encounters = s.encounters.filter((x) => !x.base.deterioration);
      const e = new Encounter(CASES.find((c) => c.id === id), s.unit.type);
      e.arrivedAt = s.clock;
      e._arrivalNotified = true;
      s.encounters.unshift(e);
      return { name: e.c.patient.name, steps: Math.floor(deteriorateAt(e.c.triage.priority)) + 1 };
    }, rp.id);
    await page.evaluate((ms) => window.__plantao.clock.step(ms), dg.steps * 10000);
    await page.locator('.popup-wrap.blocking .popup.arrival').waitFor();
    if (!(await arrivalCard.innerText()).includes('Piorou na espera: Emergência')) throw new Error(`${rp.id} left waiting was not reclassified as Emergência`);
    await arrivalCard.getByRole('button', { name: 'Atender agora' }).click();
    await page.locator('.popup-wrap').waitFor({ state: 'detached' });
    if (!(await page.locator('.pane .vitals').innerText()).includes(rp.vital)) throw new Error(`${rp.id}: the triage tab does not show the worsened vital signs`);
    await page.getByRole('tab', { name: /Decisão/ }).click();
    if (!(await page.locator('.pane .reassess-lock').innerText()).includes(rp.item)) throw new Error(`${rp.id}: the lock does not name the reassessment item`);
    await page.getByRole('tab', { name: /Exame físico/ }).click();
    await page.locator('[data-step=reassess]').click();
    if (!(await page.locator('.pane .finding', { hasText: rp.finding }).count())) throw new Error(`${rp.id}: the reassessment does not show the worsened finding`);
    await page.getByRole('tab', { name: /Decisão/ }).click();
    await page.locator(`input[name=dx][value="${rp.dx}"]`).check();
    await page.locator(`input[name=cd][value="${rp.cd}"]`).check();
    await page.locator('[data-step=finish]').click();
    await page.locator('.modal-back.confirm-finish').getByRole('button', { name: /Confirmar/ }).click();
    const fb = await page.locator('.modal-back.feedback').innerText();
    if (!['Diagnóstico correto', 'Conduta adequada', 'Piorou na espera', rp.teach].every((t) => fb.includes(t))) throw new Error(`${rp.id}: the feedback does not score or teach the worsened answers: ${fb}`);
    await page.locator('[data-step=feedback-next]').click();
    console.log(`✔ deterioration (${rp.id}): ${dg.name} reclassified red, reassessed, the path's answers scored right`);
    await page.locator('.topbar .btn.ghost').first().click(); // ←: leave the shift
    await page.getByRole('button', { name: 'Sair', exact: true }).click();
  }
  // random events (P1-09): a system-down event scheduled on the live shift shows its popup and the effect chip,
  // and each action costs extra shift time while it lasts
  await page.removeLocatorHandler(eventCard);
  await page.locator('.unit').first().click();
  await page.locator('.spec').first().click();
  await startSupervised(page);
  await page.locator('.qcard button:not([disabled])').first().click();
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  const evAt = await page.evaluate(() => {
    const s = window.__plantao.shift;
    for (const e of s.upcoming()) e.arrivedAt = s.endsAt - 1; // no arrival card in the way
    s.pendingEvents = []; // drop any rolled event: this check schedules its own
    const at = s.clock + 20;
    s.scheduleEvent('system_down', at);
    s.advance(at - 1 - s.clock);
    return at;
  });
  await page.locator('.pane .opt').first().click(); // crosses the event minute through the UI
  await eventCard.waitFor();
  const evText = await eventCard.innerText();
  if (!/sistema do prontuário caiu/.test(evText) || !/Sistema fora do ar até \d\d:\d\d/.test(evText)) throw new Error(`unexpected event popup: ${evText}`);
  if (/\d+\s*min\b/.test(evText)) throw new Error(`event popup shows scaled minutes: ${evText}`);
  if (await page.locator('.popup-wrap.blocking').count()) throw new Error('an event popup must not block the screen');
  const chip = page.locator('.topbar .chip.effect', { hasText: /Sistema fora do ar até/ });
  await chip.waitFor();
  if (SHOTS) { await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/10-imprevisto.png` }); }
  await eventCard.getByRole('button', { name: 'Entendi' }).click();
  await eventCard.waitFor({ state: 'detached' });
  const t0 = await page.evaluate(() => window.__plantao.shift.clock);
  await page.locator('.pane .opt').first().click();
  const t1 = await page.evaluate(() => window.__plantao.shift.clock);
  if (t1 - t0 !== 3) throw new Error(`a question during the system-down event advanced the clock by ${t1 - t0}, expected 3`);
  await page.evaluate(() => { const s = window.__plantao.shift; s.advance(s.activeEffects()[0].until - s.clock); });
  await page.locator('.pane .opt').first().click();
  if (await chip.count()) throw new Error('the effect chip stays after the event ends');
  // a loss the event caused shows in the summary but does not count in the bonus
  const evEnd = await page.evaluate(() => {
    const s = window.__plantao.shift;
    s.changeSatisfaction(-15, 'impatient', s.encounters[1], { excused: 'system_down' });
    s.advance(s.endsAt - s.clock);
    return { dx: s.current.c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: s.current.c.conduct.options.find((o) => o.kind === 'correct').id };
  });
  await page.getByRole('tab', { name: /Decisão/ }).click();
  await page.locator(`input[name=dx][value="${evEnd.dx}"]`).check();
  await page.locator(`input[name=cd][value="${evEnd.cd}"]`).check();
  await reassessIfNeeded(page);
  await page.getByRole('button', { name: /Finalizar atendimento/ }).click();
  await page.locator('[data-step=finish-confirm]').click(); // finishing asks for confirmation (P1-08)
  await page.waitForSelector('.modal');
  await page.locator('.modal .btn.primary').click();
  await page.waitForSelector('text=Fim de plantão', { timeout: 3000 });
  const evSat = await page.locator('.modal li.satisfaction').textContent();
  if (!/Satisfação com a espera: 85\/100/.test(evSat) || !/15 pontos atribuídos ao imprevisto \(não contam no bônus\)/.test(evSat) || !/\+10$/.test(evSat.trim())) throw new Error(`unexpected satisfaction line after an event: ${evSat}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/11-imprevisto-resumo.png` });
  console.log(`✔ random event: "system_down" at ${evAt}, popup, chip, slower actions, excused loss in the summary`);
  await page.getByRole('button', { name: /Voltar ao menu/ }).click();
  // next step (P2-01): one highlighted action per state, empty states say what to do, a result toast opens the results
  await page.locator('.unit').nth(1).click(); // UPA: lab results come back during the shift
  await page.locator('.spec').first().click();
  await startSupervised(page);
  await page.evaluate(() => {
    const s = window.__plantao.shift;
    s.pendingEvents = [];
    for (const e of s.upcoming()) e.arrivedAt = s.endsAt - 1; // patients arrive only when this check brings them in
  });
  // bring the next upcoming patient in now; `calm` makes them green, `quiet` skips their arrival card
  const bringIn = (opts) => page.evaluate(({ calm, quiet }) => {
    const s = window.__plantao.shift;
    const e = s.upcoming()[0];
    if (calm) e.c = { ...e.c, triage: { ...e.c.triage, priority: 'green' } }; // a copy: the shared case data is untouched
    e.arrivedAt = s.clock;
    e._arrivalNotified = !!quiet;
    window.__plantao.clock.step(10000); // one shift minute: the screen picks the arrival up
    return e.c.id;
  }, opts);
  await expectStep('call', 'room free, a patient waiting');
  if (!/Chame para começar/.test(await page.locator('.free-room-hint').textContent())) throw new Error('the free room does not say to call the next patient');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/12a-next-call.png` });
  await page.locator('[data-step=call]').click();
  await expectStep('tab:triage', 'patient just called');
  if (!/Siga com o atendimento/.test(await page.locator('.queue .empty').textContent())) throw new Error('the empty queue does not say what to do');
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  await expectStep('tab:history', 'anamnese not started');
  await page.locator('.pane .opt').first().click();
  await expectStep('tab:physical', 'physical exam not started');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/12e-next-tab.png` });
  await page.getByRole('tab', { name: /Exame físico/ }).click();
  await page.locator('.pane .opt').first().click();
  await expectStep('decide', 'enough gathered');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/12b-next-decide.png` });
  await page.getByRole('tab', { name: /Exames/ }).click();
  await page.evaluate(() => document.querySelectorAll('.test-cat').forEach((d) => { d.open = true; }));
  {
    // working hypothesis (P1-08): lab and imaging locked until one is recorded; bedside tests are not; recording costs no consultation time
    await expectStep('hypothesis', 'Exames tab before the working hypothesis');
    const lab = page.locator('.pane .opt.locked').first();
    if (!(await lab.isDisabled()) || !/🔒.*registre a hipótese antes/.test(await lab.textContent())) throw new Error('a lab test can be ordered before the working hypothesis, or does not say why it is locked');
    if (await page.locator('.pane .opt', { hasText: '· laboratório' }).count()) throw new Error('an unlocked lab test before the working hypothesis');
    if (await page.locator('.pane .opt:not(.locked)', { hasText: 'resultado na consulta' }).first().isDisabled()) throw new Error('a bedside test is locked');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/12f-hypothesis.png` });
    await page.locator('[data-step=hypothesis]').click();
    if (await page.evaluate(() => window.__plantao.shift.current.hypothesis)) throw new Error('a hypothesis was recorded with no option picked');
    const pick = await page.evaluate(() => { const e = window.__plantao.shift.current; return { dx: e.c.diagnosis.options.find((o) => o.kind === 'correct').id, spent: e.minutesSpent }; });
    await page.locator(`input[name=hx][value="${pick.dx}"]`).check();
    await page.locator('[data-step=hypothesis]').click();
    const hx = await page.evaluate(() => { const e = window.__plantao.shift.current; return { hx: e.hypothesis, spent: e.minutesSpent - e.time.thinking, actions: e.time.questions + e.time.physical + e.time.orders }; });
    if (hx.hx?.dx !== pick.dx || hx.spent !== hx.actions) throw new Error(`hypothesis not recorded, or it cost consultation time: ${JSON.stringify(hx)}`);
    if (!/Hipótese de trabalho:/.test(await page.locator('.pane .hx-recorded').textContent()) || await page.locator('.pane .hx-panel').count()) throw new Error('the recorded hypothesis is not shown in place of the panel');
    await page.evaluate(() => document.querySelectorAll('.test-cat').forEach((d) => { d.open = true; }));
  }
  await page.locator('.pane .opt', { hasText: '· laboratório' }).first().click();
  await expectStep('wait-here', 'a test still out and no one else to see');
  {
    // the screen says when the patient comes back, as a clock time (never minutes), on the button, the Exames tab and the queue card
    const label = clockLabelAt(await page.evaluate(() => { const s = window.__plantao.shift; return Math.min(Math.max(...s.current.pendingExams(s.clock).map(([, r]) => r.readyAt)), s.endsAt); }));
    const btn = await page.locator('[data-step=send-wait]').textContent();
    if (!btn.includes(`volta às ${label}`) || /\d+\s*min/.test(btn)) throw new Error(`send-wait button does not say when the patient comes back: ${btn}`);
    if (!(await page.locator('.pane .return-note').textContent()).includes(label)) throw new Error('the Exames tab does not say when the results come');
    await page.locator('[data-step=send-wait]').click();
    const card = page.locator('.qcard', { hasText: await page.evaluate(() => window.__plantao.shift.encounters[0].c.patient.name) });
    if (!(await card.textContent()).includes(`Exames até ${label}`) || !(await card.locator('.tbar.exam').count())) throw new Error('the queue card does not show the return time and the exam bar');
  }
  await expectStep('wait-next', 'room free, no one to call yet');
  if (!/Aguardar próximo/.test(await page.locator('.free-room-hint').textContent())) throw new Error('the free room does not say how to move on');
  await bringIn({ quiet: true });
  await expectStep('call', 'a new patient waiting');
  await page.locator('[data-step=call]').click();
  const p2 = await page.evaluate(() => window.__plantao.shift.current.c.id);
  await page.evaluate(() => { const s = window.__plantao.shift; const e = s.encounters[0]; s.advance(Math.max(...[...e.requested.values()].map((r) => r.readyAt)) - s.clock); });
  await page.getByRole('tab', { name: /Anamnese/ }).click();
  await page.locator('.pane .opt').first().click(); // any action announces the results
  const resultToast = page.locator('.toast.clickable', { hasText: /^Resultados de .* Clique para abrir\.$/ });
  await resultToast.first().waitFor();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/12c-next-result-toast.png` });
  await resultToast.first().click();
  const opened = await page.evaluate(() => { const s = window.__plantao.shift; return { cur: s.current?.c.id, first: s.encounters[0].c.id, tab: document.querySelector('.tab.active')?.dataset.step, paused: s.encounters.filter((e) => e.status === 'paused').map((e) => e.c.id) }; });
  if (opened.cur !== opened.first || opened.tab !== 'tab:tests' || opened.paused.join() !== p2) throw new Error(`the result toast did not open that patient's results: ${JSON.stringify(opened)}`);
  if (!(await page.locator('.pane .hx-recorded').count()) || await page.locator('.pane .opt.locked').count()) throw new Error('the working hypothesis was lost when the patient came back');
  await expectStep('decide', 'results opened, enough gathered');
  await page.locator('[data-step=decide]').click();
  await expectStep('finish', 'decision tab');
  let firstFinish = false;
  let hxSeen = false;
  const finishRight = async () => {
    await reassessIfNeeded(page);
    const d = await page.evaluate(() => { const c = window.__plantao.shift.current.c; return { dx: c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: c.conduct.options.find((o) => o.kind === 'correct').id }; });
    await page.locator(`input[name=dx][value="${d.dx}"]`).check();
    await page.locator(`input[name=cd][value="${d.cd}"]`).check();
    await page.locator('[data-step=finish]').click();
    // finishing asks for confirmation (P1-08): "Voltar" keeps the patient in the room with the choices kept
    await page.locator('.modal-back.confirm-finish').waitFor();
    await expectStep('finish-confirm', 'finish confirmation');
    if (!firstFinish) {
      firstFinish = true;
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/12g-finish-confirm.png` });
      await page.locator('.modal-back.confirm-finish').getByRole('button', { name: 'Voltar' }).click();
      const kept = await page.evaluate(() => ({ status: window.__plantao.shift.current?.status, dx: document.querySelector('input[name=dx]:checked')?.value }));
      if (kept.status !== 'in_progress' || kept.dx !== d.dx) throw new Error(`"Voltar" did not keep the consultation: ${JSON.stringify(kept)}`);
      await page.locator('[data-step=finish]').click();
    }
    await page.locator('[data-step=finish-confirm]').click();
    await page.waitForSelector('.modal-back.feedback');
    await expectStep('feedback-next', 'feedback');
    const hxNote = await page.locator('.modal-back.feedback .hx-note').count() ? await page.locator('.modal-back.feedback .hx-note').textContent() : null;
    const hxLine = await page.locator('.modal-back.feedback .score-lines li', { hasText: 'Hipótese de trabalho' }).count();
    const hadHx = await page.evaluate(() => !!window.__plantao.shift.results.at(-1).enc.hypothesis);
    if (hadHx !== !!hxNote || hadHx !== !!hxLine || (hadHx && !/era o diagnóstico correto; você a manteve/.test(hxNote))) throw new Error(`feedback hypothesis comparison: ${hadHx} ${hxNote} ${hxLine}`);
    if (hadHx) hxSeen = true;
    await page.locator('[data-step=feedback-next]').click();
  };
  await finishRight();
  if (!hxSeen) throw new Error('no feedback showed the working hypothesis');
  await expectStep('call', 'a paused patient in the queue');
  if (!/Retomar atendimento/.test(await page.locator('[data-step=call]').textContent())) throw new Error('the call button does not say it resumes the paused patient');
  if (!/pausado/.test(await page.locator('.free-room-hint').textContent())) throw new Error('the free room does not say the patient is paused');
  await page.getByRole('button', { name: /Pausar/ }).click();
  await expectStep('continue', 'pause screen');
  await page.locator('[data-step=continue]').click();
  await bringIn({ calm: true });
  await arrivalCard.waitFor();
  await expectStep('attend', 'arrival with the room free');
  await arrivalCard.getByRole('button', { name: 'Depois' }).click();
  await arrivalCard.waitFor({ state: 'detached' });
  await page.locator('[data-step=call]').click();
  if (await page.evaluate(() => window.__plantao.shift.current?.c.id) !== p2) throw new Error('"Retomar atendimento" did not resume the paused patient');
  await bringIn({ calm: true });
  await arrivalCard.waitFor();
  await expectStep('later', 'calm arrival during a consultation');
  if (SHOTS) { await page.waitForTimeout(500); await page.screenshot({ path: `${SHOTS}/12d-next-arrival-later.png` }); }
  await arrivalCard.getByRole('button', { name: 'Depois' }).click();
  await arrivalCard.waitFor({ state: 'detached' });
  // end of the shift: the summary takes the step (waiting patients held off, so none leaves and ends the shift, P2-20)
  await page.evaluate(() => { const s = window.__plantao.shift; for (const e of s.encounters) if (e !== s.current && e.status === 'waiting') e.arrivedAt = Math.max(e.arrivedAt, s.endsAt - 1); s.advance(s.endsAt - s.clock); });
  await page.getByRole('tab', { name: /Decisão/ }).click();
  await finishRight();
  await page.waitForSelector('.modal-back.summary', { timeout: 3000 });
  await expectStep('summary-menu', 'shift summary');
  // calm by default, no animation; the tutorial switch (P2-04) makes it stronger
  const look = await page.evaluate(() => {
    const el = document.querySelector('.next-step');
    const calm = getComputedStyle(el);
    window.__plantao.setNextStepEmphasis(true);
    const strong = getComputedStyle(el).outlineWidth;
    window.__plantao.setNextStepEmphasis(false);
    return { calm: calm.outlineWidth, anim: calm.animationName, strong };
  });
  if (look.calm !== '2px' || look.anim !== 'none' || look.strong !== '3px') throw new Error(`next-step highlight: ${JSON.stringify(look)}`);
  console.log('✔ next step: one highlight per state (call, triage, anamnese, physical, decide, hypothesis, finish, finish-confirm, wait, feedback, paused, pause, arrival, summary); result toast opens the results');
  await page.locator('[data-step=summary-menu]').click();
  await shiftHistory(page);
  await phoneAndTablet();
  await phoneFixes();
  await desktopStart();
  await accessibility();
  await resumeAfterReload();
  await goalsRun();
  await distinctionRun();
  await unlocksRun();
  await dailyRun();
  await logbookRun({ viewport: { width: 1366, height: 820 } }, 'desktop');
  await logbookRun(devices['Pixel 7'], 'phone');
  await waitRulesRun({ viewport: { width: 1366, height: 820 } }, 'desktop');
  await waitRulesRun(devices['Pixel 7'], 'phone');
  await splinsRun();
  await difficultyRun();
  await trailerRun();
  // PICU scene: picu-poa, the PICU without a goal (PLT-31 locks picu-rio behind one), from a save where it is open
  if (SHOTS) {
    await page.evaluate(([k, v, xp]) => localStorage.setItem(k, JSON.stringify({ version: v, tutorial: 'done', xp })),
      [await page.evaluate(() => window.__plantao.saveKey), SAVE_VERSION, 20000]);
    await page.reload();
    const picu = page.locator('[data-focus="unit:picu-poa"]');
    if (await picu.isDisabled()) throw new Error('PLT-237: the PICU unit is locked in the screenshot run');
    await picu.click();
    await page.getByRole('button', { name: /Começar plantão/ }).click();
    await page.locator('.qcard button:not([disabled])').first().click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${SHOTS}/05-utip.png` });
  }
} finally {
  await browser.close();
  server.kill();
}

// Phone and tablet layout (P2-10): in their own touch contexts, so the desktop runs above stay as they are.
// A one-finger swipe of dy pixels from the middle of the element, as real touch events (they make pointer events too).
async function swipe(p, locator, dy) {
  const b = await locator.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: ty }] });
  await touch('touchStart', y);
  for (let i = 1; i <= 5; i++) await touch('touchMove', y + (dy * i) / 5);
  await touch('touchEnd');
  await cdp.detach();
  await p.waitForTimeout(100);
}

async function phoneAndTablet() {
  const sizes = [
    { name: 'phone', width: 390, height: 844, phone: true },
    { name: 'tablet', width: 820, height: 1180 },
    { name: 'landscape', width: 844, height: 390, phone: true, side: true }, // stage and chart side by side
  ];
  for (const vp of sizes) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: !!vp.phone });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`${vp.name}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error') errors.push(`${vp.name}: ${m.text()}`); });
    const fail = (msg) => { throw new Error(`${vp.name} ${vp.width}x${vp.height}: ${msg}`); };
    const arrival = p.locator('.popup.arrival:not(.out)');
    await p.goto(`${SITE}?clock=manual`);
    // the guided first shift: the coach card never covers the next-step control, the tabs or the footer
    await p.locator('.tutorial-offer').getByRole('button', { name: 'Começar tutorial' }).click();
    await p.waitForSelector('.game');
    const coachCheck = async (what) => {
      await p.waitForTimeout(250);
      const r = await p.evaluate(() => {
        const box = (el) => el && el.getBoundingClientRect();
        const coach = box(document.querySelector('.popup.coach:not(.out)'));
        const hit = (el) => { const b = box(el); return b && b.height > 0 && b.bottom > coach.top + 1 && b.top < coach.bottom - 1 && b.right > coach.left + 1 && b.left < coach.right - 1; };
        const step = document.querySelector('.next-step');
        return { coach: !!coach, step: step?.dataset.step, stepShown: !!step?.getClientRects().length, covered: [step, document.querySelector('.tabs'), document.querySelector('.footer-actions')].filter((el) => el && hit(el)).map((el) => el.className) };
      });
      if (!r.coach || !r.stepShown || r.covered.length) fail(`coach covers ${what}, or the highlight is hidden: ${JSON.stringify(r)}`);
    };
    await coachCheck('the call');
    await p.locator('[data-step=call]').click();
    await coachCheck('the chart');
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/p2-10-${vp.name}-tutorial.png` });
    await p.locator('.popup.coach').getByRole('button', { name: 'Pular tutorial' }).click();
    await p.locator('.modal-back.confirm-skip').getByRole('button', { name: 'Sair do tutorial' }).click();
    await p.waitForSelector('.menu');
    // a normal shift
    await p.locator('.unit').first().click();
    await p.getByRole('button', { name: /Começar plantão/ }).click();
    await p.waitForSelector('.game');
    await p.evaluate(() => document.getElementById('toasts')?.replaceChildren());
    const layout = () => p.evaluate(() => {
      const box = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height), w: Math.round(r.width) }; };
      // controls under the touch size: every visible button, tab and hotspot on the shift screen
      const small = [...document.querySelectorAll('.game button, .game [role=tab], .popup:not(.out) button')]
        .filter((el) => el.offsetParent && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.queue:not(:has(*))'))
        .map((el) => { const r = el.getBoundingClientRect(); return [el.textContent.trim().slice(0, 20) || el.className, Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44);
      return { docW: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight, stage: box('.stage'), sheet: box('.sheet'), chart: box('.chart'), tabs: box('.tabs'), footer: box('.footer-actions'), clock: box('.topbar .clock'), small };
    });
    let l = await layout();
    if (l.docW > vp.width || l.docH > vp.height) fail(`page overflows the viewport: ${l.docW}x${l.docH}`);
    if (!l.clock || l.clock.bottom > vp.height || l.clock.right > vp.width) fail('the clock is not on screen');
    // phones: the waiting-room drawing gives way to the waiting button, which shows and hides the queue
    const waitBtn = p.locator('.wait-btn');
    if (vp.phone) {
      if (await p.locator('.waiting').isVisible()) fail('the waiting-room drawing shows on a phone');
      if (!/pacientes? na espera/.test(await waitBtn.getAttribute('aria-label'))) fail(`waiting button: ${await waitBtn.getAttribute('aria-label')}`);
    } else if (await waitBtn.isVisible()) fail('the waiting button shows on a tablet');
    // the door hotspot calls the next patient
    for (let i = 0; i < 10 && !(await p.locator('.hotspot.hs-door[aria-disabled=false]').count()); i++) await p.evaluate(() => window.__plantao.clock.step(20000));
    for (const later of await p.locator('.popup:not(.out) [data-step=later]').all()) await later.click().catch(() => {});
    await p.locator('.hotspot.hs-door').tap();
    await p.waitForFunction(() => !!window.__plantao.shift.current);
    await p.waitForTimeout(300);
    l = await layout();
    if (l.docW > vp.width || l.docH > vp.height) fail(`page overflows with a patient: ${l.docW}x${l.docH}`);
    if (vp.side ? !(l.stage.right <= l.chart.left + 2) : !(l.stage.top < l.sheet.top)) fail(`the stage is not ${vp.side ? 'beside the chart' : 'above the sheet'}`);
    for (const k of ['tabs', 'footer']) if (!l[k] || l[k].bottom > vp.height || l[k].top < 0) fail(`${k} not inside the viewport: ${JSON.stringify(l[k])}`);
    if (l.small.length) fail(`controls under 44px: ${JSON.stringify(l.small)}`);
    if (vp.phone && await p.locator('.queue').isVisible()) fail('the queue stays open on a phone while a patient is in the room');
    if (vp.phone) {
      await waitBtn.tap();
      if (!(await p.locator('.queue').isVisible()) || await waitBtn.getAttribute('aria-expanded') !== 'true') fail('the waiting button does not show the queue');
      await waitBtn.tap();
    }
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/p2-10-${vp.name}-half.png` });
    // the sheet: full height hides the stage (and its hotspots), half brings it back; focus never stays on a hidden control
    const handle = p.locator('.sheet-handle');
    await p.locator('.hotspot.hs-patient').waitFor({ state: 'visible' }); // once the patient stands at the desk
    if (vp.side) { if (await handle.isVisible()) fail('a landscape phone shows the sheet handle'); } else {
    await p.locator('.hotspot.hs-patient').focus();
    await handle.tap();
    if (await handle.getAttribute('aria-expanded') !== 'true') fail('the handle does not report the full sheet');
    const full = await p.evaluate(() => ({ stage: getComputedStyle(document.querySelector('.stage')).visibility, focusHidden: !!document.activeElement.closest('.stage') }));
    if (full.stage !== 'hidden' || full.focusHidden) fail(`full sheet: ${JSON.stringify(full)}`);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/p2-10-${vp.name}-full.png` });
    await handle.tap();
    if (await handle.getAttribute('aria-expanded') !== 'false') fail('the handle does not report the half sheet');
    // P2-25: the handle reads as a button (no drag grip), and a swipe on it works too: up expands, down collapses
    if (await handle.locator('.grip').count()) fail('the handle still shows a drag grip');
    await swipe(p, handle, -60);
    if (await handle.getAttribute('aria-expanded') !== 'true') fail('a swipe up on the handle does not expand the sheet');
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/p2-25-${vp.name}-swiped-up.png` });
    await swipe(p, handle, 60);
    if (await handle.getAttribute('aria-expanded') !== 'false') fail('a swipe down on the handle does not collapse the sheet');
    await swipe(p, handle, 60); // already half: stays half
    if (await handle.getAttribute('aria-expanded') !== 'false') fail('a swipe down on the half sheet changes it');
    // a tap still toggles after a swipe; Chrome sends no click for a touch within ~300 ms of the last one, so pause first
    await p.waitForTimeout(800);
    await handle.tap();
    if (!await p.waitForFunction(() => document.querySelector('.sheet-handle').getAttribute('aria-expanded') === 'true', null, { timeout: 2000 }).catch(() => false)) fail('a tap after a swipe does not expand the sheet');
    await handle.tap();
    await p.waitForFunction(() => document.querySelector('.sheet-handle').getAttribute('aria-expanded') === 'false', null, { timeout: 2000 });
    if (SHOTS) await handle.screenshot({ path: `${SHOTS}/p2-25-${vp.name}-handle.png` });
    }
    // the hotspots follow the canvas after the resize: the patient hotspot opens the region menu
    await p.waitForTimeout(200);
    const spot = await p.evaluate(() => {
      const c = document.querySelector('.stage canvas').getBoundingClientRect(), b = document.querySelector('.hotspot.hs-patient').getBoundingClientRect();
      return b.width > 0 && b.left >= c.left - 1 && b.right <= c.right + 1 && b.top >= c.top - 1 && b.bottom <= c.bottom + 1;
    });
    if (!spot) fail('the patient hotspot is outside the canvas after the sheet came back');
    await p.locator('.hotspot.hs-patient').tap();
    await p.locator('.region-menu').waitFor();
    await p.keyboard.press('Escape');
    // an arrival popup fits the width
    await p.evaluate(() => { const s = window.__plantao.shift; const e = s.upcoming()[0]; e.arrivedAt = s.clock + 1; e._arrivalNotified = false; window.__plantao.clock.step(10000); }); // arrives on the next shift minute
    {
      await arrival.waitFor({ timeout: 3000 });
      await p.waitForTimeout(400); // the slide in
      const pop = await arrival.boundingBox();
      if (pop.x < 0 || pop.x + pop.width > vp.width + 1) fail(`the arrival popup overflows: ${JSON.stringify(pop)}`);
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/p2-10-${vp.name}-arrival.png` });
      await arrival.getByRole('button', { name: 'Depois' }).tap();
    }
    await ctx.close();
  }
  console.log('✔ phone, tablet and landscape: fits the viewport, stage above the chart sheet, 44px targets, sheet handle (tap and swipe), waiting button, hotspots after resize, coach clear of the controls');
}

// Phone playtest fixes (P2-18), on Playwright's Pixel 7 profile: the start button after a unit tap, a way back from
// the menu's screens, action costs without hover, no decision button in the footer, the latest exchange with the
// sheet at full height, and speech balloons that stay put.
async function phoneFixes() {
  const SKIP_TUTORIAL = JSON.stringify({ version: 3, tutorial: 'skipped' });
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`P2-18: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`P2-18: ${m.text()}`); });
  const fail = (msg) => { throw new Error(`P2-18 phone: ${msg}`); };
  const shots = async (name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/p2-18-${name}.png` }); };
  await p.goto(`${SITE}?clock=manual`);
  await p.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), SKIP_TUTORIAL);
  await p.reload();

  // a unit tap brings the start button into view
  const start = p.getByRole('button', { name: /Começar plantão/ });
  if (await inScrollBox(start)) fail('the start button is on screen before any tap, so the check proves nothing');
  await p.locator('.unit:not(.locked)').first().tap();
  // a smooth scroll, longer since every level has a unit card (PLT-31)
  for (let t = 0; t < 25 && !await inScrollBox(start); t++) await p.waitForTimeout(100);
  if (!await inScrollBox(start)) fail('a unit tap leaves the start button off screen');
  await shots('1-unit-tap');

  // Conquistas, Como jogar and Carreira close with their Voltar button, with Escape and with the back gesture
  await p.evaluate(() => scrollTo(0, 0));
  for (const name of ['Conquistas', 'Como jogar', 'Carreira']) {
    for (const how of ['button', 'escape', 'gesture']) {
      await p.locator('.menu-actions .btn', { hasText: name }).tap();
      const back = p.locator('.modal .modal-close');
      await back.waitFor();
      if (how === 'button') {
        if (!await inScrollBox(back)) fail(`${name}: Voltar is not on screen`);
        if (name === 'Como jogar') await shots('6-back-button');
        // still reachable at the end of a long screen
        await p.locator('.modal').evaluate((el) => { el.scrollTop = el.scrollHeight; });
        if (!await inScrollBox(back)) fail(`${name}: Voltar scrolls away`);
        await back.tap();
      } else if (how === 'escape') await p.keyboard.press('Escape');
      else await p.evaluate(() => history.back());
      await p.waitForFunction(() => !document.querySelector('.modal-back'), null, { timeout: 2000 }).catch(() => fail(`${name}: ${how} does not close it`));
      await p.waitForTimeout(100); // the history step that closing by button or Escape takes back
      const after = await p.evaluate(() => ({ menu: !!document.querySelector('.menu'), state: history.state, url: location.href }));
      if (!after.menu || after.state != null || !after.url.startsWith(SITE)) fail(`${name}: after ${how}: ${JSON.stringify(after)}`);
    }
  }

  // a shift: call the first patient
  await p.locator('.unit:not(.locked)').first().tap();
  await p.evaluate((seed) => window.__plantao.seedNextShift(seed), SHIFT_SEED);
  await start.tap();
  await p.waitForSelector('.game');
  for (let i = 0; i < 10 && !(await p.locator('[data-step=call]:not([disabled])').count()); i++) await p.evaluate(() => window.__plantao.clock.step(20000));
  for (const later of await p.locator('.popup:not(.out) [data-step=later]').all()) await later.tap().catch(() => {});
  await p.locator('[data-step=call]').tap();
  await p.waitForFunction(() => !!window.__plantao.shift.current);
  await p.evaluate(() => document.getElementById('toasts')?.replaceChildren());
  await p.locator('.hotspot.hs-patient').waitFor({ state: 'visible' }); // at the desk
  const tabBtn = (name) => p.getByRole('tab', { name: new RegExp(`^${name}`) });
  // the highlighted Triagem tab swiped past the left edge: a hint names it, and showing it never moves the tabs
  // (a hint in the row's flow pushed the tab back, hid itself and froze the page in a loop)
  for (const x of [20, 200]) {
    await p.locator('.tabs').evaluate((el, v) => { el.scrollLeft = v; }, x);
    const left = await Promise.race([
      p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => { const h = document.querySelector('.tab-hint.left:not([hidden])'); ok({ next: document.querySelector('.next-step')?.id, hint: h?.textContent ?? null }); }))),
      new Promise((ok) => setTimeout(() => ok('frozen'), 3000)),
    ]);
    if (left === 'frozen') fail(`the page froze with the tab row scrolled to ${x}px`);
    if (left.next !== 'chart-tab-triage' || !/^‹ .* Triagem$/.test(left.hint ?? '')) fail(`left hint at ${x}px: ${JSON.stringify(left)}`);
  }
  await p.locator('.tab-hint.left').tap();
  await p.waitForTimeout(700);
  if (await p.locator('.tab-hint.left').isVisible()) fail('the left hint did not bring the Triagem tab back');

  // every action shows its share of the consultation target, without a hover
  const { c, scale } = await p.evaluate(() => ({ c: window.__plantao.shift.current.c, scale: window.__plantao.shift.current.budgetScale }));
  const share = (cost) => `⏱ +${Math.max(1, Math.round((cost / consultTarget(c, scale)) * 100))}%`;
  for (const [tabName, cost, sel] of [['Anamnese', ACTION_COST.question, '.pane .opts .opt'], ['Exame físico', ACTION_COST.physical, '.pane .opts .opt'], ['Exames', ACTION_COST.order, '.pane .opts .opt:not(.locked)']]) {
    await tabBtn(tabName).tap();
    if (tabName === 'Exames') for (let i = 0; i < 20 && await p.locator('.test-cat:not([open]) summary').count(); i++) await p.locator('.test-cat:not([open]) summary').first().tap();
    const tags = await p.locator(sel).evaluateAll((els) => els.map((el) => { const t = el.querySelector('.cost'); return t && t.getClientRects().length ? t.textContent : null; }));
    if (!tags.length || tags.some((t) => t !== share(cost))) fail(`${tabName}: cost tags ${JSON.stringify(tags.slice(0, 5))}, expected ${share(cost)} on all ${tags.length}`);
    if (tabName === 'Anamnese') await shots('3-cost-tags');
  }

  // no decision button in the footer on any tab; the Decisão tab is the way there
  for (const name of ['Triagem', 'Anamnese', 'Exame físico', 'Exames']) {
    await tabBtn(name).tap();
    if (await p.locator('.footer-actions [data-step=decide]').isVisible()) fail(`the footer decision button shows on ${name}`);
  }

  // the speech balloons: both shown, inside the stage, apart; returns which side the doctor's is on
  const balloons = () => p.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
    const one = (side) => { const el = document.querySelector(`.balloon.${side}`); return el && !el.hidden && getComputedStyle(el).visibility === 'visible' ? r(el) : null; };
    return { stage: r(document.querySelector('.scene-box')), doctor: one('doctor'), pt: one('pt') };
  });
  const check = (b, round) => {
    if (!b.doctor || !b.pt) fail(`${round}: a balloon is missing: ${JSON.stringify(b)}`);
    for (const k of ['doctor', 'pt']) {
      const x = b[k];
      if (x.l < b.stage.l - 1 || x.r > b.stage.r + 1 || x.t < b.stage.t - 1 || x.b > b.stage.b + 1) fail(`${round}: the ${k} balloon leaves the stage: ${JSON.stringify(b)}`);
    }
    if (b.doctor.l < b.pt.r && b.pt.l < b.doctor.r && b.doctor.t < b.pt.b && b.pt.t < b.doctor.b) fail(`${round}: the balloons overlap: ${JSON.stringify(b)}`);
    return b.doctor.l < b.pt.l ? 'doctor-left' : 'doctor-right';
  };
  // the sheet at full height hides the stage: the latest question and its answer stay in view in the Anamnese tab
  const handle = p.locator('.sheet-handle');
  await tabBtn('Anamnese').tap();
  await handle.tap();
  const last = p.locator('.pane .last-exchange');
  const expectLast = async (round) => {
    const want = await p.evaluate(() => { const e = window.__plantao.shift.current; const l = e.log.filter((x) => x.kind === 'q').at(-1); return { q: l.q, a: e.speakerFor(l.a).text }; });
    if (!await last.isVisible() || !await inScrollBox(last)) fail(`${round}: the latest exchange is not in view`);
    const text = await last.textContent();
    if (!text.includes(want.q) || !text.includes(want.a)) fail(`${round}: the latest exchange shows "${text}", expected ${JSON.stringify(want)}`);
  };
  await p.locator('.pane .opts .opt').first().tap();
  await expectLast('first question');
  await p.locator('.pane .opts .opt').first().tap();
  await p.locator('.pane').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await expectLast('second question, list scrolled down');
  await shots('2-latest-exchange');
  await handle.tap();
  await expectLast('half sheet, stage in view (P2-21)');
  await p.waitForTimeout(300);
  // the lines said while the stage was hidden come back sized for the stage, by their speakers
  check(await balloons(), 'after the full sheet');

  // the balloons stay on their speaker's side, apart and inside the stage, and hold still between lines
  const ask = async () => { await tabBtn('Anamnese').tap(); await p.locator('.pane .opts .opt').first().tap(); await p.waitForTimeout(300); };
  await ask();
  const b1 = await balloons();
  const side = check(b1, 'third question');
  await shots('5-balloons');
  await ask();
  const b2 = await balloons();
  if (check(b2, 'fourth question') !== side) fail(`the balloons swapped sides: ${JSON.stringify([b1, b2])}`);
  let drift = 0;
  for (let i = 0; i < 8; i++) {
    await p.waitForTimeout(125);
    const b = await balloons();
    for (const k of ['doctor', 'pt']) if (b[k]) drift = Math.max(drift, Math.abs(b[k].l - b2[k].l), Math.abs(b[k].t - b2[k].t));
  }
  if (drift > 4) fail(`the balloons drift ${drift}px with nobody talking`);

  // the next-step highlight lands on the Decisão tab once enough is gathered
  await tabBtn('Exame físico').tap();
  await p.locator('.pane .opts .opt').first().tap();
  for (const later of await p.locator('.popup:not(.out) [data-step=later]').all()) await later.tap().catch(() => {});
  await tabBtn('Anamnese').tap();
  await p.waitForTimeout(100);
  const tabSpot = async () => {
    const spot = await p.evaluate(() => {
      const el = document.querySelector('.next-step'), hint = document.querySelector('.tab-hint:not([hidden])');
      return el && { id: el.id, hint: hint && { side: hint.classList.contains('left') ? 'left' : 'right', text: hint.textContent, h: hint.getBoundingClientRect().height } };
    });
    return spot && { ...spot, inRow: await inScrollBox(p.locator('.next-step').first()) };
  };
  // the tab row scrolls sideways on a phone: the Decisão tab starts past the right edge, and a hint there names it
  let spot = await tabSpot();
  if (!spot || spot.id !== 'chart-tab-decision') fail(`the decide highlight: ${JSON.stringify(spot)}`);
  if (spot.inRow) fail('the Decisão tab is already in view, so the hint check proves nothing');
  if (spot.hint?.side !== 'right' || !/Decisão ›/.test(spot.hint.text) || spot.hint.h < 44) fail(`no hint toward the Decisão tab: ${JSON.stringify(spot)}`);
  await shots('4-no-decision-button');
  await p.locator('.tab-hint.right').tap();
  await p.waitForTimeout(700); // a smooth scroll
  spot = await tabSpot();
  if (!spot.inRow || spot.hint) fail(`the hint did not bring the Decisão tab into view: ${JSON.stringify(spot)}`);
  await shots('4b-decision-tab-in-view');
  await tabBtn('Decisão').tap();
  if (await p.locator('.tab[aria-selected=true]').getAttribute('id') !== 'chart-tab-decision') fail('the Decisão tab does not open after the hint');
  await ctx.close();

  // a mouse keeps the hover preview and the footer button, with no cost tags
  {
    const dctx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
    const d = await dctx.newPage();
    d.on('pageerror', (e) => errors.push(`P2-18 desktop: ${e.message}`));
    await d.goto(`${SITE}?clock=manual`);
    await d.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), SKIP_TUTORIAL);
    await d.reload();
    await d.locator('.unit:not(.locked)').first().click();
    await d.getByRole('button', { name: /Começar plantão/ }).click();
    await d.waitForSelector('.game');
    for (let i = 0; i < 10 && !(await d.locator('[data-step=call]:not([disabled])').count()); i++) await d.evaluate(() => window.__plantao.clock.step(20000));
    for (const later of await d.locator('.popup:not(.out) [data-step=later]').all()) await later.click().catch(() => {});
    await d.locator('[data-step=call]').click();
    await d.getByRole('tab', { name: /^Anamnese/ }).click();
    if (await d.locator('.pane .opt .cost').first().isVisible()) throw new Error('P2-18 desktop: cost tags show with a mouse');
    if (!await d.locator('.footer-actions [data-step=decide]').isVisible()) throw new Error('P2-18 desktop: the footer decision button is gone');
    // P2-21: the answer shows inside the chart, where the player clicked, and stays in the pane's visible box when the list scrolls
    for (let i = 0; i < 2; i++) await d.locator('.pane .opts .opt').first().click();
    await d.locator('.pane').evaluate((el) => { el.scrollTop = el.scrollHeight; });
    const dl = await d.evaluate(() => {
      const e = window.__plantao.shift.current; const l = e.log.filter((x) => x.kind === 'q').at(-1);
      const card = document.querySelector('.chart .pane .last-exchange'); const pane = card?.closest('.pane');
      if (!card) return null;
      const c = card.getBoundingClientRect(); const v = pane.getBoundingClientRect();
      return { text: card.textContent, q: l.q, a: e.speakerFor(l.a).text, inside: c.height > 0 && c.top >= v.top - 1 && c.bottom <= v.bottom + 1, scrolled: pane.scrollTop > 0 };
    });
    if (!dl) throw new Error('P2-21 desktop: no latest exchange in the chart');
    if (!dl.text.includes(dl.q) || !dl.text.includes(dl.a)) throw new Error(`P2-21 desktop: the chart shows "${dl.text}", expected ${dl.q} / ${dl.a}`);
    if (!dl.scrolled) throw new Error('P2-21 desktop: the pane did not scroll, so the pinned card was not tested');
    if (!dl.inside) throw new Error(`P2-21 desktop: the latest exchange leaves the pane's visible box (scrolled: ${dl.scrolled})`);
    if (SHOTS) await d.screenshot({ path: `${SHOTS}/p2-21-desktop-latest-exchange.png` });
    await dctx.close();
  }
  console.log('✔ phone fixes (Pixel 7): start button after a unit tap, Voltar/Escape/back gesture on Conquistas, Como jogar and Carreira, cost tags without hover, no footer decision button, latest exchange with the full and half sheet and on desktop (P2-21), balloons on their sides and still');
}

// The start button after a unit pick on desktop too (P2-22): a short window scrolls it into view, at once under
// reduced motion; a window tall enough to show it does not scroll.
async function desktopStart() {
  const SKIP_TUTORIAL = JSON.stringify({ version: 3, tutorial: 'skipped' });
  const fail = (msg) => { throw new Error(`P2-22 desktop: ${msg}`); };
  const open = async (opts) => {
    const ctx = await browser.newContext(opts);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`P2-22: ${e.message}`));
    await p.goto(`${SITE}?clock=manual`);
    await p.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), SKIP_TUTORIAL);
    await p.reload();
    return { ctx, p, start: p.getByRole('button', { name: /Começar plantão/ }) };
  };

  for (const [label, opts, smooth] of [['smooth', {}, true], ['reduced motion', { reducedMotion: 'reduce' }, false]]) {
    const { ctx, p, start } = await open({ viewport: { width: 1366, height: 600 }, ...opts });
    if (await inScrollBox(start)) fail(`${label}: the start button is on screen before the pick, so the check proves nothing`);
    await p.locator('.unit:not(.locked)').first().click();
    // under reduced motion the jump is instant: one frame, no waiting for an animation
    if (smooth) await p.waitForFunction(() => { const r = document.querySelector('[data-focus="start"]')?.getBoundingClientRect(); return r && r.top >= 0 && r.bottom <= innerHeight + 1; }, null, { timeout: 3000 }).catch(() => {});
    else await p.evaluate(() => new Promise(requestAnimationFrame));
    if (!await inScrollBox(start)) fail(`${label}: a unit pick leaves the start button below the fold`);
    await ctx.close();
  }

  // tall enough to show the button after the pick (which adds the specialty row), short enough that the page can scroll
  // 1950: the goals card (PLT-62), the daily card (PLT-32) and the difficulty line and preceptor toggle (PLT-35) sit above the units, and every level has a unit card (PLT-31)
  const { ctx, p, start } = await open({ viewport: { width: 1366, height: 1950 } });
  await p.locator('.unit:not(.locked)').first().click();
  await p.waitForTimeout(700); // room for a smooth scroll that should not happen
  if (!await inScrollBox(start)) fail('the start button is off screen in a tall window, so the no-scroll check proves nothing');
  if (!await canScroll(p)) fail('the tall window has nothing to scroll, so the no-scroll check proves nothing');
  if (await p.evaluate(() => scrollY) !== 0) fail('a unit pick scrolls although the start button was on screen');
  await ctx.close();
  console.log('✔ desktop start button (P2-22): a unit pick scrolls it into view in a short window, at once under reduced motion; no scroll when it is on screen');
}

// Accessibility (P2-11), in its own contexts like the layout checks above.
async function accessibility() {
  // accessibility (P2-11): a keyboard-only playthrough at desktop and phone sizes, the chart's screen-reader labels,
  // F6 into a non-blocking popup, and reduced motion from the OS setting and from the menu toggle
  const SKIP_TUTORIAL = JSON.stringify({ version: 3, tutorial: 'skipped' });
  for (const vp of [{ name: 'desktop', width: 1366, height: 820 }, { name: 'phone', width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`keyboard ${vp.name}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error') errors.push(`keyboard ${vp.name}: ${m.text()}`); });
    const fail = (msg) => { throw new Error(`keyboard ${vp.name}: ${msg}`); };
    await p.goto(`${SITE}?clock=manual`);
    await p.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), SKIP_TUTORIAL);
    await p.reload();
    const focused = () => p.evaluate(() => {
      const a = document.activeElement;
      return { tag: a?.tagName, key: a?.dataset?.focus ?? a?.dataset?.step ?? null, cls: a?.className ?? '', inModal: !!a?.closest('.modal'), inPopup: !!a?.closest('.popup') };
    });
    const notBody = async (what) => { const f = await focused(); if (!f.tag || f.tag === 'BODY') fail(`focus fell to the page after ${what}`); return f; };
    // an urgent arrival takes the keyboard; Escape answers "Depois" for it, as a keyboard player would
    const key = async (k) => {
      if (await p.locator('.popup-wrap.blocking:not(.closing)').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      await p.keyboard.press(k);
    };
    /** Presses Tab (or Shift+Tab) until the focused element matches `sel`. */
    const tabTo = async (sel, back = false) => {
      for (let i = 0; i < 120; i++) {
        if (await p.evaluate((s) => document.activeElement?.matches(s), sel)) return;
        await key(back ? 'Shift+Tab' : 'Tab');
      }
      fail(`Tab never reached ${sel}`);
    };
    const press = async (sel, k = 'Enter', back = false) => { await tabTo(sel, back); await key(k); await p.waitForTimeout(60); };

    // menu: pick a unit and start, keeping the focus on the card picked
    await press('.unit:not([disabled])');
    if ((await notBody('picking a unit')).key?.startsWith('unit:') !== true) fail('focus left the unit card after picking it');
    await press('[data-focus=start]');
    await p.waitForSelector('.game');
    await notBody('starting the shift');
    await p.evaluate(() => document.getElementById('toasts')?.replaceChildren());
    // call the next patient: the focus moves onto the chart's selected tab
    await press('[data-step=call]');
    let f = await notBody('calling a patient');
    if (!/\btab\b/.test(f.cls)) fail(`calling did not focus the chart tab: ${JSON.stringify(f)}`);
    // tabs: arrows, Home and End; the panel is labelled by the selected tab
    await key('End');
    if ((await focused()).key !== 'tab:decision') fail('End did not move to the last tab');
    await key('Home');
    await key('ArrowRight');
    const tabs = await p.evaluate(() => {
      const sel = document.querySelector('.tab[aria-selected=true]');
      const panel = document.getElementById('chart-panel');
      return { sel: sel?.id, focus: document.activeElement === sel, labelled: panel?.getAttribute('aria-labelledby'), role: panel?.getAttribute('role'),
        controls: [...document.querySelectorAll('.tab')].every((t) => t.getAttribute('aria-controls') === 'chart-panel'),
        roving: [...document.querySelectorAll('.tab')].map((t) => t.tabIndex).join('') };
    });
    if (tabs.sel !== 'chart-tab-history' || !tabs.focus || tabs.labelled !== tabs.sel || tabs.role !== 'tabpanel' || !tabs.controls || tabs.roving !== '-10-1-1-1') fail(`tabs: ${JSON.stringify(tabs)}`);
    // ask a question: the focus stays in the list (on the next question)
    const asked0 = await p.evaluate(() => window.__plantao.shift.current.asked.size);
    await press('[data-focus^="q:"]');
    f = await notBody('asking a question');
    if (await p.evaluate(() => window.__plantao.shift.current.asked.size) !== asked0 + 1) fail('Enter did not ask the question');
    if (!f.key?.startsWith('q:')) fail(`after asking, focus is not on the next question but on ${JSON.stringify(f)}`);
    // examine
    await press('.tab[aria-selected=true]', 'ArrowRight', true);
    await press('[data-focus^="px:"]');
    await notBody('examining');
    if (!await p.evaluate(() => window.__plantao.shift.current.examined.size)) fail('Enter did not examine');
    // tests: the locked ones say why in their own text (lesson L56); record the hypothesis, then order one
    await press('.tab[aria-selected=true]', 'ArrowRight', true);
    if (await p.locator('.hx-panel').count()) {
      const locked = await p.evaluate(() => [...document.querySelectorAll('.opt.locked')].map((b) => b.textContent));
      if (locked.some((t) => !/registre a hipótese antes/.test(t))) fail(`a locked test does not say why: ${locked}`);
      await press('[data-focus^="hx:"]', 'Space');
      await press('[data-step=hypothesis]');
      await notBody('recording the hypothesis');
      if (!await p.evaluate(() => window.__plantao.shift.current.hypothesis)) fail('the hypothesis was not recorded');
    }
    await press('summary[data-focus^="cat:"]');
    await press('[data-focus^="test:"]:not([disabled])');
    await notBody('ordering a test');
    if (!await p.evaluate(() => window.__plantao.shift.current.requested.size)) fail('Enter did not order a test');
    // labels: meters in clock times (never minutes), the canvas names the patient, triage in words
    const sr = await p.evaluate(() => ({
      meters: [...document.querySelectorAll('[role=meter]')].map((m) => m.getAttribute('aria-valuetext') || ''),
      canvas: document.querySelector('.stage canvas').getAttribute('aria-label'),
      name: window.__plantao.shift.current.c.patient.name,
      triage: document.querySelector('.triage-dot').getAttribute('aria-label'),
      clock: document.querySelector('.clock').getAttribute('aria-label'),
      hotspots: [...document.querySelectorAll('.hotspot')].map((b) => `${b.getAttribute('aria-label')} ${b.textContent}`),
    }));
    if (!sr.meters.length || sr.meters.some((t) => !/\d\d:\d\d|Resultado liberado/.test(t) || /\bmin/.test(t))) fail(`meter texts: ${JSON.stringify(sr.meters)}`);
    if (!sr.canvas.includes(sr.name) || !/^Classificação de risco: \S/.test(sr.triage) || !/^Relógio do plantão: \d\d:\d\d, termina às \d\d:\d\d$/.test(sr.clock)) fail(`labels: ${JSON.stringify(sr)}`);
    if (sr.hotspots.some((t) => /\bmin/.test(t))) fail(`a hotspot speaks of minutes: ${sr.hotspots}`);
    // decide and finish; the confirmation and the feedback keep the keyboard, Escape closes the feedback
    // phones have no footer decision button (P2-18): End on the tabs reaches Decisão
    if (vp.name === 'phone') await press('.tab[aria-selected=true]', 'End', true);
    else await press('[data-step=decide]');
    await press('[data-focus^="dx:"]', 'Space');
    await press('[data-focus^="cd:"]', 'Space');
    await press('[data-step=finish]');
    // a harmful first pick meets the preceptor (PLT-35): its card takes the keyboard, Enter goes back to the decision
    if (await p.locator('.modal-back.preceptor-stop').count()) {
      if ((await focused()).key !== 'preceptor-back') fail('the preceptor card did not take the focus');
      await key('Enter');
      await p.locator('.modal-back.preceptor-stop').waitFor({ state: 'detached' });
      await press('[data-step=finish]');
    }
    for (let i = 0; i < 6; i++) await key('Tab');
    if (!(await focused()).inModal) fail('Tab left the finish confirmation');
    await press('[data-step=finish-confirm]');
    await p.locator('.modal-back.feedback').waitFor();
    if (!(await focused()).inModal) fail('the feedback did not take the focus');
    await key('Escape');
    if (await p.locator('.modal-back.feedback').count()) fail('Escape did not close the feedback');
    await notBody('closing the feedback');
    // F6: into a non-blocking popup and back; a blocking one already has the keyboard
    // a calm arrival, so the popup does not block and F6 is what reaches it
    await p.evaluate(() => { const s = window.__plantao.shift; const e = s.upcoming().find((x) => !['red', 'orange'].includes(x.c.triage.priority)) ?? s.upcoming()[0]; if (e) { e.arrivedAt = s.clock + 1; e._arrivalNotified = false; } window.__plantao.clock.step(10000); });
    const pop = p.locator('.popup.arrival:not(.out)');
    await pop.waitFor({ timeout: 3000 }).catch(() => fail('no arrival popup to test F6 on'));
    {
      const before = await focused();
      if (await p.locator('.popup-wrap.blocking:not(.closing)').count()) {
        if (!before.inPopup) fail('a blocking arrival did not take the focus');
      } else {
        if (await pop.getAttribute('aria-keyshortcuts') !== 'F6') fail('the popup does not announce its F6 shortcut');
        await p.keyboard.press('F6');
        if (!(await focused()).inPopup) fail('F6 did not reach the popup');
        await p.keyboard.press('F6');
        const back = await focused();
        if (back.inPopup || back.tag === 'BODY') fail(`F6 did not go back: ${JSON.stringify(back)}`);
      }
    }
    await ctx.close();
  }
  console.log('✔ keyboard (desktop and phone): a whole case by keyboard, focus kept after each action, tabs pattern, dialogs keep the keyboard, F6 into popups; meters, canvas, triage and clock labels in clock times');

  // reduced motion: from the OS setting, the popup fades and the patient is in place at once
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`reduced motion: ${e.message}`));
    const fail = (msg) => { throw new Error(`reduced motion: ${msg}`); };
    await p.goto(`${SITE}?clock=manual`);
    await p.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), SKIP_TUTORIAL);
    await p.reload();
    const menu = await p.evaluate(() => ({ cls: document.documentElement.classList.contains('reduce-motion'), box: document.querySelector('.reduce-motion-toggle input')?.checked, locked: document.querySelector('.reduce-motion-toggle input')?.disabled, text: document.querySelector('.reduce-motion-toggle')?.textContent }));
    if (!menu.cls || !menu.box || !menu.locked || !/ativado pelo sistema/.test(menu.text)) fail(`OS setting: ${JSON.stringify(menu)}`);
    await p.locator('.unit').first().click();
    await p.getByRole('button', { name: /Começar plantão/ }).click();
    await p.waitForSelector('.game');
    await p.locator('[data-step=call]').click();
    await p.waitForTimeout(150); // walking in takes about two seconds; with reduced motion the patient is at the desk on the next frame
    if (await p.locator('.hotspot.hs-patient').isHidden()) fail('the patient walked in instead of appearing at the desk');
    await p.evaluate(() => { const s = window.__plantao.shift; const e = s.upcoming()[0]; e.arrivedAt = s.clock + 1; e._arrivalNotified = false; window.__plantao.clock.step(10000); });
    const card = p.locator('.popup.arrival:not(.out)');
    await card.waitFor({ timeout: 3000 });
    const anim = await card.evaluate((el) => getComputedStyle(el).animationName);
    if (anim !== 'popup-fade-in') fail(`the popup animation is ${anim}`);
    const still = await p.evaluate(() => {
      const hint = document.querySelector('.next-step');
      const toast = document.querySelector('.toast');
      return { hint: hint && getComputedStyle(hint).animationName, toast: toast && parseFloat(getComputedStyle(toast).animationDuration) };
    });
    if ((still.hint && still.hint !== 'none') || (still.toast != null && still.toast > 0.001)) fail(`motion left: ${JSON.stringify(still)}`);
    await ctx.close();
  }
  // reduced motion from the menu toggle, saved with the progress
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`motion toggle: ${e.message}`));
    const fail = (msg) => { throw new Error(`motion toggle: ${msg}`); };
    await p.goto(`${SITE}?clock=manual`);
    await p.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), SKIP_TUTORIAL);
    await p.reload();
    const on = () => p.evaluate(() => document.documentElement.classList.contains('reduce-motion'));
    if (await on()) fail('reduced motion is on without the OS setting or the toggle');
    await p.locator('.reduce-motion-toggle input').focus();
    await p.keyboard.press('Space');
    if (!await on()) fail('the toggle did not turn reduced motion on');
    if (!await p.evaluate(() => document.activeElement?.matches('.reduce-motion-toggle input'))) fail('the toggle lost the focus');
    await p.reload();
    if (!await on() || !await p.locator('.reduce-motion-toggle input').isChecked()) fail('the toggle was not saved');
    await p.locator('.reduce-motion-toggle input').uncheck();
    if (await on()) fail('the toggle did not turn reduced motion off');
    await ctx.close();
  }
  console.log('✔ reduced motion: OS setting (toggle shown on and locked), popup fades, patient in place at once, no pulse or slide; menu toggle saved');

  // instant reward (P2-17): a right answer plays the reveal (skippable), a wrong one stays quiet; a level-up pops
  // in the next menu once; reduced motion shows the end state at once
  {
    const pick = (right) => async (p) => {
      await p.locator('[data-step=call]').click();
      await p.getByRole('tab', { name: /Decisão/ }).click();
      const d = await p.evaluate((ok) => {
        const c = window.__plantao.shift.current.c;
        const of = (q) => q.options.find((o) => (ok ? o.kind === 'correct' : o.kind !== 'correct' && o.kind !== 'acceptable')).id;
        return { dx: of(c.diagnosis), cd: of(c.conduct) };
      }, right);
      await p.locator(`input[name=dx][value="${d.dx}"]`).check();
      await p.locator(`input[name=cd][value="${d.cd}"]`).check();
      await reassessIfNeeded(p);
      await p.getByRole('button', { name: /Finalizar atendimento/ }).click();
      // a harmful wrong pick meets the preceptor first (PLT-35): back to the decision, then confirm it anyway
      const stop = p.locator('.modal-back.preceptor-stop');
      if (await stop.or(p.locator('.modal-back.confirm-finish')).first().waitFor().then(() => stop.count())) {
        await stop.getByRole('button', { name: 'Rever a decisão' }).click();
        await p.getByRole('button', { name: /Finalizar atendimento/ }).click();
      }
      await p.locator('[data-step=finish-confirm]').click();
      await p.waitForSelector('.modal-back.feedback');
    };
    const start = async (p) => {
      await p.locator('.unit').first().click();
      await p.getByRole('button', { name: /Começar plantão/ }).click();
      await p.waitForSelector('.game');
    };
    const feedback = (p) => p.evaluate(() => {
      const box = document.querySelector('.modal-back.feedback .modal');
      return { revealing: box.classList.contains('revealing'), rv: box.querySelectorAll('.rv').length, shown: box.querySelectorAll('.rv.shown').length,
        stamp: !!box.querySelector('.stamp'), level: !!box.querySelector('.level-up'), xp: box.querySelector('[data-count]')?.textContent ?? null,
        points: window.__plantao.shift.results.at(-1).result.points };
    });

    const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`reward: ${e.message}`));
    const fail = (msg) => { throw new Error(`reward: ${msg}`); };
    await p.goto(`${SITE}?clock=manual`);
    await p.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), SKIP_TUTORIAL);
    await p.reload();
    await start(p);
    // one XP short of level 2, so the right answer levels up
    await p.evaluate(() => { window.__plantao.state.xp = 999; });
    await pick(true)(p);
    const during = await feedback(p);
    if (!during.revealing || !during.stamp || !during.level || during.rv < 5 || during.shown === during.rv) fail(`right answer, while revealing: ${JSON.stringify(during)}`);
    await p.locator('.modal-back.feedback .modal h2').click(); // a click skips to the end
    const after = await feedback(p);
    if (after.revealing || after.shown !== after.rv || after.xp !== `+${after.points} XP`) fail(`right answer, skipped: ${JSON.stringify(after)}`);
    await p.locator('[data-step=feedback-next]').click();
    if (!await p.locator('.topbar .xp .xp-float').count()) fail('no floating +XP on the top bar');
    if (await p.locator('.topbar .chip.streak').count()) fail('a streak of one shows on the top bar');
    // leave the shift: the menu shows the new level once
    await p.locator('[data-focus=leave]').click();
    await p.getByRole('button', { name: 'Sair', exact: true }).click();
    if (!await p.locator('.menu .level-pop .level-new').count()) fail('the menu does not show the new level');
    await p.locator('.unit').first().click(); // re-renders the menu
    if (await p.locator('.menu .level-new').count()) fail('the new-level mark shows twice');
    // a wrong answer: no reveal, no stamp, nothing hidden
    await p.getByRole('button', { name: /Começar plantão/ }).click();
    await p.waitForSelector('.game');
    await pick(false)(p);
    const wrong = await feedback(p);
    if (wrong.revealing || wrong.rv || wrong.stamp || wrong.xp !== null) fail(`wrong answer: ${JSON.stringify(wrong)}`);
    await p.locator('[data-step=feedback-next]').click();
    if (await p.locator('.topbar .xp .xp-float').count()) fail('a wrong answer floats +XP');
    await ctx.close();

    // reduced motion: a right answer shows its end state at once
    const rctx = await browser.newContext({ viewport: { width: 1366, height: 820 }, reducedMotion: 'reduce' });
    const rp = await rctx.newPage();
    rp.on('pageerror', (e) => errors.push(`reward, reduced motion: ${e.message}`));
    await rp.goto(`${SITE}?clock=manual`);
    await rp.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), SKIP_TUTORIAL);
    await rp.reload();
    await start(rp);
    await pick(true)(rp);
    const still = await feedback(rp);
    if (still.revealing || !still.stamp || still.shown !== still.rv || still.xp !== `+${still.points} XP`) throw new Error(`reward, reduced motion: ${JSON.stringify(still)}`);
    await rctx.close();
  }
  console.log('✔ instant reward: a right answer reveals (skippable) with stamp, count-up, level-up and +XP, then a one-time menu mark; a wrong one stays quiet; reduced motion shows the end state at once');
}

// A shift in progress survives a reload (P3-14): the menu offers it, Retomar brings it back where it stopped, a
// finished case's XP is not counted twice, starting another shift over it asks first, the end of the shift clears it,
// the guided first shift leaves it alone, and a broken snapshot shows no card and keeps the progress.
// Shift history (P3-20): the shift just played is in "Histórico" after a reload, and opens to its cases and teaching.
async function shiftHistory(page) {
  const fail = (msg) => { throw new Error(`history: ${msg}`); };
  const top = await page.evaluate(() => window.__plantao.state.history[0]);
  if (!top) fail('the finished shift was not recorded');
  // earlier runs in this page played shifts too: the newest entry, in the save, is the one just finished
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem(window.__plantao.saveKey)).history ?? []);
  if (!stored.length || JSON.stringify(stored[0]) !== JSON.stringify(top)) fail('the finished shift is not the newest entry in the save');
  await page.reload();
  await page.getByRole('button', { name: /Histórico/ }).click();
  const rows = page.locator('.history-row');
  if (await rows.count() !== stored.length) fail(`${await rows.count()} rows after a reload, expected ${stored.length}`);
  const unit = UNITS.find((u) => u.id === top.unit);
  const row = await rows.first().textContent();
  if (!row.includes(unit.name) || !row.includes(`${top.seen} atendido`) || !row.includes(`+${top.xp} XP`) || !row.includes(`Satisfação ${top.sat}/100`)) fail(`row text: ${row}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/30a-history.png` });
  await rows.first().click();
  const cases = page.locator('.history-case');
  if (await cases.count() !== top.cases.length || !top.cases.length) fail(`${await cases.count()} cases listed, expected ${top.cases.length}`);
  const first = await cases.first().textContent();
  if (!/Diagnóstico: /.test(first) || !/Conduta: /.test(first) || /Diagnóstico: —/.test(first)) fail(`case text: ${first}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/30b-history-shift.png` });
  await cases.first().getByRole('button', { name: /Ver ensino/ }).click();
  const teach = page.locator('.modal-back.history-modal').last().locator('.teach').first();
  await teach.waitFor();
  if ((await teach.textContent()).trim().length < 20) fail('the teaching text is empty');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
  await page.locator('.modal-back').first().waitFor({ state: 'detached' });
  console.log('✔ shift history: the finished shift is listed after a reload, opens to its cases and their teaching');
}

// Case logbook (PLT-33): the finished cases with their best stars, missed ones first and tagged; the teaching; a retry
// that plays the case alone, raises the best stars and changes nothing else in the save; a saved shift in progress
// is left alone. Runs on desktop and on the Pixel 7 profile.
async function logbookRun(device, label) {
  const ctx = await browser.newContext(device);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`logbook (${label}): ${e.message}`));
  const fail = (msg) => { throw new Error(`logbook (${label}): ${msg}`); };
  const press = (loc) => (label === 'phone' ? loc.tap() : loc.click());
  const arrival = p.locator('.popup.arrival:not(.out)');
  await p.addLocatorHandler(arrival, async () => { await arrival.getByRole('button', { name: 'Depois' }).click(); }, { noWaitAfter: true });
  const stored = () => p.evaluate(() => JSON.parse(localStorage.getItem(window.__plantao.saveKey)));
  const MISSED = 'peds-bronchiolitis', DONE = 'im-cap';
  await p.goto(`${SITE}?clock=manual`);
  await p.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), JSON.stringify({ version: 6, tutorial: 'skipped', xp: 400, shifts: 2,
    badges: ['first_shift'], states: ['PE'], counters: { cleanStreak: 2 }, cases: { [DONE]: 3, [MISSED]: 1 } }));
  await p.reload();

  // leave a shift in progress, which no retry may touch
  await press(p.locator('.unit:not(.locked)').first());
  await press(p.getByRole('button', { name: /Começar plantão/ }));
  await p.waitForSelector('.game');
  await p.evaluate(() => window.__plantao.clock.step(5_000));
  await p.reload();
  await p.locator('.resume-card').waitFor();
  const saved = await stored();
  if (!saved.activeShift) fail('no shift in progress to keep');
  const keep = (sv) => JSON.stringify({ ...sv, cases: null });

  // the list: counts, missed first with the visible tag, every case retryable, no right answer shown
  await press(p.getByRole('button', { name: /Diário de casos/ }));
  const modalBox = p.locator('.modal-back.logbook-modal');
  await modalBox.waitFor();
  const { CASES } = await import('../src/data/cases/index.js');
  const intro = await modalBox.locator('p.small.muted').first().textContent();
  if (!intro.includes(`2 de ${CASES.length} casos vistos`)) fail(`count: ${intro}`);
  const rows = modalBox.locator('.logbook-case');
  if (JSON.stringify(await rows.evaluateAll((els) => els.map((el) => el.dataset.case))) !== JSON.stringify([MISSED, DONE])) fail('rows are not missed first');
  const missedRow = rows.nth(0), doneRow = rows.nth(1);
  if (!/Para refazer/.test(await missedRow.textContent()) || /Para refazer: abaixo/.test(await doneRow.textContent())) fail('the "Para refazer" tag is on the wrong rows');
  if (!(await missedRow.textContent()).includes('⭐') || (await missedRow.textContent()).includes('⭐⭐') || !(await doneRow.textContent()).includes('⭐⭐⭐')) fail('best stars');
  if (await modalBox.locator('[data-retry]').count() !== 2) fail('every finished case has "Tentar de novo"');
  const bronch = CASES.find((c) => c.id === MISSED);
  if ((await modalBox.textContent()).includes(bronch.diagnosis.options.find((o) => o.kind === 'correct').label)) fail('the list shows the right diagnosis');
  if (!await inScrollBox(missedRow.locator('[data-retry]'))) fail('the first retry button is not in view');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/31a-logbook-${label}.png` });

  // the teaching: text and references
  await press(missedRow.getByRole('button', { name: /Ver ensino/ }));
  const teachModal = p.locator('.modal-back.history-modal').last();
  await teachModal.locator('.teach').first().waitFor();
  if (!(await teachModal.locator('.teach').first().textContent()).includes(bronch.teaching.slice(0, 40))) fail('teaching text');
  if (await teachModal.locator('.refs li').count() !== bronch.references.length) fail('references');
  await p.keyboard.press('Escape');
  await teachModal.locator('.teach').first().waitFor({ state: 'detached' }).catch(() => {});
  if (await p.locator('.modal-back').count() !== 1) fail('closing the teaching did not return to the logbook');

  // a retry: the case alone, no events or Splins; a right answer raises the best and nothing else
  await press(missedRow.locator('[data-retry]'));
  await p.waitForSelector('.game');
  const sh = await p.evaluate(() => { const s = window.__plantao.shift; return { practice: window.__plantao.practice, cases: s.encounters.map((e) => e.base.id), events: s.pendingEvents.length, splins: s.splinsOn }; });
  if (sh.practice !== MISSED || JSON.stringify(sh.cases) !== JSON.stringify([MISSED]) || sh.events || sh.splins) fail(`retry shift: ${JSON.stringify(sh)}`);
  if (keep(await stored()) !== keep(saved)) fail('starting a retry changed the save');
  await press(p.locator('.qcard button:not([disabled])').first());
  const right = await p.evaluate(() => { const c = window.__plantao.shift.current.c; return { dx: c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: c.conduct.options.find((o) => o.kind === 'correct').id }; });
  await press(p.getByRole('tab', { name: /Decisão/ }));
  await p.locator(`input[name=dx][value="${right.dx}"]`).check();
  await p.locator(`input[name=cd][value="${right.cd}"]`).check();
  await press(p.getByRole('button', { name: /Finalizar atendimento/ }));
  await press(p.locator('[data-step=finish-confirm]'));
  await p.waitForSelector('.modal-back.feedback');
  if (!/treino: sem XP/.test(await p.locator('.modal-back.feedback').textContent())) fail('the feedback does not say the retry pays no XP');
  if (await p.locator('[data-step=feedback-next]').textContent() !== 'Encerrar treino') fail('the feedback button does not end the retry');
  const stars = await p.evaluate(() => window.__plantao.shift.results[0].result.stars);
  const after = await stored();
  if (after.cases[MISSED] !== Math.max(1, stars)) fail(`best stars ${after.cases[MISSED]} after a ${stars}-star retry`);
  if (keep(after) !== keep(saved)) fail(`a retry changed more than the best stars:\n${keep(saved)}\n${keep(after)}`);
  await press(p.locator('.modal-back.feedback .btn.primary'));
  const summary = p.locator('.modal-back.practice-summary');
  await summary.waitFor();
  if (!/Fim do treino/.test(await summary.textContent()) || !/não dá XP/.test(await summary.textContent())) fail('practice summary text');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/31b-logbook-retry-${label}.png` });
  // back to the logbook: the new best shows; the menu still offers the saved shift
  await press(summary.getByRole('button', { name: /Voltar ao diário/ }));
  await modalBox.waitFor();
  if (stars === 3 && /Para refazer: abaixo/.test(await modalBox.locator(`[data-case="${MISSED}"]`).textContent())) fail('a 3-star retry kept the tag');
  await p.keyboard.press('Escape');
  await p.locator('.resume-card').waitFor();

  // leaving a retry from the top bar keeps the saved shift, and so does a reload in the middle of one
  await press(p.getByRole('button', { name: /Diário de casos/ }));
  await press(modalBox.locator(`[data-retry="${DONE}"]`));
  await p.waitForSelector('.game');
  await press(p.getByRole('button', { name: 'Sair do plantão' }));
  await press(p.locator('.modal').getByRole('button', { name: 'Sair', exact: true }));
  await p.locator('.resume-card').waitFor();
  if (JSON.stringify((await stored()).activeShift) !== JSON.stringify(saved.activeShift)) fail('leaving a retry changed the saved shift');
  await press(p.getByRole('button', { name: /Diário de casos/ }));
  await press(modalBox.locator(`[data-retry="${DONE}"]`));
  await p.waitForSelector('.game');
  await p.reload();
  await p.locator('.resume-card').waitFor();
  if (JSON.stringify((await stored()).activeShift) !== JSON.stringify(saved.activeShift)) fail('a reload during a retry changed the saved shift');
  await ctx.close();
  console.log(`✔ logbook (${label}): missed first with the tag, teaching, a retry that raises only the best stars, the saved shift kept`);
}

async function resumeAfterReload() {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`resume: ${e.message}`));
  const fail = (msg) => { throw new Error(`resume: ${msg}`); };
  const arrival = p.locator('.popup.arrival:not(.out)');
  await p.addLocatorHandler(arrival, async () => { await arrival.getByRole('button', { name: 'Depois' }).click(); }, { noWaitAfter: true });
  const event = p.locator('.popup.event:not(.out)');
  await p.addLocatorHandler(event, async () => { await event.getByRole('button', { name: 'Entendi' }).click(); }, { noWaitAfter: true });
  const stored = () => p.evaluate(() => JSON.parse(localStorage.getItem(window.__plantao.saveKey)));
  const shiftState = () => p.evaluate(() => {
    const s = window.__plantao.shift;
    return { clock: s.clock, satisfaction: s.satisfaction, current: s.current?.c.id ?? null, results: s.results.length,
      encounters: s.encounters.map((e) => [e.c.id, e.status, e.arrivedAt, [...e.asked], [...e.requested.keys()], e.minutesSpent, e.dxOptions.map((o) => o.id)]) };
  });
  await p.goto(`${SITE}?clock=manual`);
  // a v3 save from before P3-14: it migrates and keeps its progress
  await p.evaluate((v) => localStorage.setItem(window.__plantao.saveKey, v), JSON.stringify({ version: 3, tutorial: 'skipped', xp: 120 }));
  await p.reload();
  if (await p.locator('.resume-card').count()) fail('a save with no shift in progress shows the resume card');

  // play part of a shift: call, ask, order a test, step the clock; a reload brings back the same shift
  await p.locator('.unit:not(.locked)').nth(1).click();
  await p.evaluate(() => window.__plantao.seedNextShift(314));
  await p.getByRole('button', { name: /Começar plantão/ }).click();
  await p.waitForSelector('.game');
  if ((await stored()).version !== SAVE_VERSION) fail(`the save was not migrated to v${SAVE_VERSION}`);
  await p.locator('.qcard button:not([disabled])').first().click();
  await p.getByRole('tab', { name: /Anamnese/ }).click();
  await p.locator('.pane .opt').first().click();
  await p.locator('.pane .opt').first().click();
  await p.evaluate(() => window.__plantao.clock.step(25_000));
  const before = await shiftState();
  if (!(await stored()).activeShift) fail('no shift in progress in the save');
  await p.reload();
  const card = p.locator('.resume-card');
  await card.waitFor();
  const cardText = await card.textContent();
  if (!cardText.includes(`Relógio parado às ${clockLabelAt(before.clock)}`) || !cardText.includes(`0/${before.encounters.length} atendidos`)) fail(`card: ${cardText}`);
  await card.getByRole('button', { name: /Retomar plantão/ }).click();
  await p.waitForSelector('.game');
  const after = await shiftState();
  if (JSON.stringify(after) !== JSON.stringify(before)) fail(`resumed shift differs:\n${JSON.stringify(before)}\n${JSON.stringify(after)}`);
  if (await p.getByRole('tab', { name: /Anamnese/ }).getAttribute('aria-selected') !== 'true') fail('the chart did not come back on its tab');
  if (!/Plantão retomado às/.test(await p.locator('.toast').first().textContent())) fail('no "Plantão retomado" toast');

  // finish the case, reload before closing the feedback: the XP is counted once
  const right = await p.evaluate(() => { const c = window.__plantao.shift.current.c; return { dx: c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: c.conduct.options.find((o) => o.kind === 'correct').id }; });
  await p.getByRole('tab', { name: /Decisão/ }).click();
  await p.locator(`input[name=dx][value="${right.dx}"]`).check();
  await p.locator(`input[name=cd][value="${right.cd}"]`).check();
  await reassessIfNeeded(p);
  await p.getByRole('button', { name: /Finalizar atendimento/ }).click();
  await p.locator('[data-step=finish-confirm]').click();
  await p.waitForSelector('.modal-back.feedback');
  const xp = await p.evaluate(() => window.__plantao.state.xp);
  if ((await stored()).xp !== xp || (await stored()).activeShift.results.length !== 1) fail('the XP and the finished case were not saved together');
  await p.reload();
  await p.locator('.resume-card').getByRole('button', { name: /Retomar plantão/ }).click();
  await p.waitForSelector('.game');
  if (await p.evaluate(() => window.__plantao.state.xp) !== xp) fail('the XP changed on resume');
  if (await p.evaluate(() => window.__plantao.shift.results.length) !== 1) fail('the finished case did not come back');

  // starting another shift over the saved one asks first; Cancelar keeps it
  await p.reload();
  await p.locator('.unit:not(.locked)').first().click();
  await p.getByRole('button', { name: /Começar plantão/ }).click();
  const drop = p.locator('.modal-back.confirm-drop');
  await drop.waitFor();
  if (!/descarta esse/.test(await drop.textContent())) fail('the popup does not say the saved shift is discarded');
  await drop.getByRole('button', { name: 'Cancelar' }).click();
  if (!await p.locator('.menu .resume-card').count()) fail('Cancelar dropped the saved shift');
  // the guided first shift leaves the saved one alone
  await p.locator('.menu').getByRole('button', { name: /Tutorial/ }).click();
  await p.waitForSelector('.game');
  await p.reload();
  if (!await p.locator('.resume-card').count()) fail('the tutorial dropped the saved shift');
  // nor does leaving it with the top bar's back button
  await p.locator('.menu').getByRole('button', { name: /Tutorial/ }).click();
  await p.waitForSelector('.game');
  await p.getByRole('button', { name: 'Sair do plantão' }).click();
  await p.getByRole('button', { name: 'Sair', exact: true }).click();
  await p.waitForSelector('.menu');
  if (!await p.locator('.resume-card').count() || !(await stored()).activeShift) fail('leaving the tutorial dropped the saved shift');
  // another tab finished the shift: this tab's card no longer resumes it
  const key = await p.evaluate(() => window.__plantao.saveKey);
  const kept = await p.evaluate((k) => localStorage.getItem(k), key);
  await p.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); s.activeShift = null; localStorage.setItem(k, JSON.stringify(s)); }, key);
  await p.locator('.resume-card').getByRole('button', { name: /Retomar plantão/ }).click();
  if (await p.locator('.game').count() || await p.locator('.resume-card').count()) fail('a shift ended in another tab was resumed');
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [key, kept]);
  await p.reload();
  // Descartar e começar: a new shift, and the old one is gone
  await p.locator('.unit:not(.locked)').first().click();
  await p.getByRole('button', { name: /Começar plantão/ }).click();
  await drop.getByRole('button', { name: /Descartar e começar/ }).click();
  await p.waitForSelector('.game');
  if (await p.evaluate(() => window.__plantao.shift.results.length) !== 0) fail('the new shift is the old one');

  // the end of the shift clears the snapshot; Descartar on the card does too
  // a minute before the end with no one in the room: the next clock minute closes the shift and opens its summary
  // the patients arrive just before the end, so none leaves unseen and the coordinator never takes the shift (P2-20)
  await p.evaluate(() => { const s = window.__plantao.shift; for (const e of s.encounters) e.arrivedAt = Math.max(e.arrivedAt, s.endsAt - 1); s.advance(s.endsAt - s.clock - 1); window.__plantao.clock.step(10_000); });
  await p.waitForSelector('text=Fim de plantão', { timeout: 3000 });
  if ((await stored()).activeShift !== null) fail('the end of the shift left a saved shift');
  await p.reload();
  if (await p.locator('.resume-card').count()) fail('a finished shift is offered again');
  await p.locator('.unit:not(.locked)').first().click();
  await p.getByRole('button', { name: /Começar plantão/ }).click();
  await p.waitForSelector('.game');
  await p.reload();
  await p.locator('.resume-card').getByRole('button', { name: 'Descartar' }).click();
  if (await p.locator('.resume-card').count() || (await stored()).activeShift !== null) fail('Descartar kept the saved shift');

  // a broken snapshot: no card, the progress stays. The XP is read here, not at the top: ending the shift above
  // may pay one of the day's random goals (unit-ubs on some dates)
  const xpKept = await p.evaluate(() => window.__plantao.state.xp);
  await p.evaluate((key) => { const s = JSON.parse(localStorage.getItem(key)); s.activeShift = { format: 1, unit: 'nowhere' }; localStorage.setItem(key, JSON.stringify(s)); }, await p.evaluate(() => window.__plantao.saveKey));
  await p.reload();
  if (await p.locator('.resume-card').count()) fail('a broken snapshot shows the resume card');
  if (await p.evaluate(() => window.__plantao.state.xp) !== xpKept) fail('a broken snapshot lost the progress');
  await ctx.close();
  console.log('✔ resume after a reload: same shift back, XP counted once, popup before discarding, cleared at the end, broken snapshot dropped');
}

// Daily and weekly goals (PLT-62): the menu card on desktop and on a phone, and a goal paid once at the end of the
// shift that completes it. The goals clock is fixed at noon in Brasília on a day whose draw has "a UBS shift".
async function goalsRun() {
  const fail = (msg) => { throw new Error(`goals: ${msg}`); };
  let noon = Date.UTC(2026, 11, 1, 15);
  while (!drawGoals('day', periodKeys(new Date(noon)).day, 1).includes('unit-ubs')) noon += 86_400_000;
  const ubs = UNITS.find((u) => u.type === 'ubs');
  const open = async (opts) => {
    const ctx = await browser.newContext(opts);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`goals: ${e.message}`));
    await p.goto(`${SITE}?clock=manual&goalsNow=${noon}`);
    await p.evaluate((k) => localStorage.setItem(k, JSON.stringify({ version: 7, tutorial: 'done', xp: 0 })), await p.evaluate(() => window.__plantao.saveKey));
    await p.reload();
    return { ctx, p };
  };
  const checkCard = async (p, where) => {
    const card = p.locator('.goals-card');
    await card.scrollIntoViewIfNeeded();
    if (!await inScrollBox(card)) fail(`${where}: the card is not in view`);
    const cols = card.locator('.goals-col');
    if (await cols.nth(0).locator('.goal').count() !== 3 || await cols.nth(1).locator('.goal').count() !== 1) fail(`${where}: not 3 daily goals and 1 weekly goal`);
    const text = await card.textContent();
    if (!/Metas de hoje.*termina em 12 h 0 min/.test(text) || !/Meta da semana.*termina em \d+ d \d+ h/.test(text)) fail(`${where}: time left: ${text}`);
    if (!/0\/1/.test(text) || !text.includes(`+${DAILY_XP} XP`)) fail(`${where}: progress or XP missing: ${text}`);
    const box = await card.boundingBox();
    if (box.x < 0 || box.x + box.width > (p.viewportSize().width + 1)) fail(`${where}: the card is wider than the screen`);
  };

  const { ctx, p } = await open({ viewport: { width: 1366, height: 820 } });
  const arrival = p.locator('.popup.arrival:not(.out)');
  await p.addLocatorHandler(arrival, async () => { await arrival.getByRole('button', { name: 'Depois' }).click(); }, { noWaitAfter: true });
  const event = p.locator('.popup.event:not(.out)');
  await p.addLocatorHandler(event, async () => { await event.getByRole('button', { name: 'Entendi' }).click(); }, { noWaitAfter: true });
  await checkCard(p, 'desktop');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/40a-goals-menu.png` });
  const ubsGoal = p.locator('.goals-card [data-goal="unit-ubs"]');
  if (/cumprida/.test(await ubsGoal.textContent())) fail('the UBS goal is done before any shift');
  // a UBS shift that runs to its end pays the goal in the summary
  const play = async () => {
    await p.locator(`[data-focus="unit:${ubs.id}"]`).click();
    await p.getByRole('button', { name: /Começar plantão/ }).click();
    await p.waitForSelector('.game');
    // the patients arrive just before the end, so none leaves unseen and the coordinator never takes the shift (P2-20)
    await p.evaluate(() => { const s = window.__plantao.shift; for (const e of s.encounters) e.arrivedAt = Math.max(e.arrivedAt, s.endsAt - 1); s.advance(s.endsAt - s.clock - 1); window.__plantao.clock.step(10_000); });
    await p.waitForSelector('.modal-back.summary', { timeout: 3000 });
  };
  const xp = await p.evaluate(() => window.__plantao.state.xp);
  await play();
  const line = p.locator('.modal-back.summary .goals-done [data-goal="unit-ubs"]');
  if (!await line.count() || !(await line.textContent()).includes(`+${DAILY_XP} XP`)) fail('the summary does not list the UBS goal with its XP');
  const gained = await p.evaluate(() => window.__plantao.state.xp) - xp;
  if (gained < DAILY_XP) fail(`the XP rose by ${gained}`);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/40b-goals-summary.png` });
  await p.locator('[data-step=summary-menu]').click();
  await p.waitForSelector('.menu');
  if (!await p.locator('.goals-card .goal.done[data-goal="unit-ubs"]').count() || !/cumprida/.test(await ubsGoal.textContent())) fail('the menu does not mark the UBS goal done');
  // a second UBS shift does not pay it again, and the goals survive a reload
  await play();
  if (await p.locator('.modal-back.summary .goals-done [data-goal="unit-ubs"]').count()) fail('the UBS goal paid twice');
  await p.locator('[data-step=summary-menu]').click();
  await p.reload();
  if (!await p.locator('.goals-card .goal.done[data-goal="unit-ubs"]').count()) fail('the paid goal is not done after a reload');
  await ctx.close();

  const phone = await open({ ...devices['Pixel 7'] });
  await checkCard(phone.p, 'Pixel 7');
  if (SHOTS) await phone.p.screenshot({ path: `${SHOTS}/40c-goals-phone.png` });
  await phone.ctx.close();
  console.log('✔ goals: menu card with 3 daily goals, the weekly goal and the time left on desktop and Pixel 7; a UBS shift pays its goal once, shown in the summary and the card');
}

// Distinctions past the top level (PLT-64): a Professor(a) one XP short of the first distinction plays a UBS shift
// whose daily goal pays it; the summary announces "Distinção 1" and the career screen shows it with the next one's bar.
async function distinctionRun() {
  const fail = (msg) => { throw new Error(`distinction: ${msg}`); };
  const TOP = LEVELS[LEVELS.length - 1].xp;
  let noon = Date.UTC(2026, 11, 1, 15);
  while (!drawGoals('day', periodKeys(new Date(noon)).day, LEVELS.length).includes('unit-ubs')) noon += 86_400_000;
  const ubs = UNITS.find((u) => u.type === 'ubs');
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`distinction: ${e.message}`));
  await p.goto(`${SITE}?clock=manual&goalsNow=${noon}`);
  await p.evaluate(([k, v, xp]) => localStorage.setItem(k, JSON.stringify({ version: v, tutorial: 'done', xp })), [await p.evaluate(() => window.__plantao.saveKey), SAVE_VERSION, TOP + DISTINCTION_XP - 1]);
  await p.reload();
  const arrival = p.locator('.popup.arrival:not(.out)');
  await p.addLocatorHandler(arrival, async () => { await arrival.getByRole('button', { name: 'Depois' }).click(); }, { noWaitAfter: true });
  const event = p.locator('.popup.event:not(.out)');
  await p.addLocatorHandler(event, async () => { await event.getByRole('button', { name: 'Entendi' }).click(); }, { noWaitAfter: true });
  await p.locator(`[data-focus="unit:${ubs.id}"]`).click();
  await p.getByRole('button', { name: /Começar plantão/ }).click();
  await p.waitForSelector('.game');
  await p.evaluate(() => { const s = window.__plantao.shift; for (const e of s.encounters) e.arrivedAt = Math.max(e.arrivedAt, s.endsAt - 1); s.advance(s.endsAt - s.clock - 1); window.__plantao.clock.step(10_000); });
  await p.waitForSelector('.modal-back.summary', { timeout: 3000 });
  const up = (await p.locator('.modal-back.summary .distinction-up').textContent().catch(() => '')) ?? '';
  if (!/⭐ Distinção 1 como Professor\(a\)/.test(up)) fail(`the summary does not announce the distinction: "${up}"`);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/43a-distinction-summary.png` });
  await p.locator('[data-step=summary-menu]').click();
  await p.waitForSelector('.menu');
  await p.getByRole('button', { name: /Carreira/ }).click();
  const top = p.locator('.career-level').last();
  const text = await top.innerText();
  if (!/Nível máximo · ⭐ Distinção 1/.test(text) || !/para a distinção 2/.test(text) || !await top.getByRole('progressbar').count()) fail(`career top row: ${text}`);
  if (SHOTS) { await top.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${SHOTS}/43b-distinction-career.png` }); }
  // a second shift with no new distinction says nothing
  await p.locator('.modal-back').click({ position: { x: 5, y: 5 } });
  await p.locator(`[data-focus="unit:${ubs.id}"]`).click();
  await p.getByRole('button', { name: /Começar plantão/ }).click();
  await p.waitForSelector('.game');
  await p.evaluate(() => { const s = window.__plantao.shift; for (const e of s.encounters) e.arrivedAt = Math.max(e.arrivedAt, s.endsAt - 1); s.advance(s.endsAt - s.clock - 1); window.__plantao.clock.step(10_000); });
  await p.waitForSelector('.modal-back.summary', { timeout: 3000 });
  if (await p.locator('.modal-back.summary .distinction-up').count()) fail('a shift with no new distinction announces one');
  await ctx.close();
  console.log('✔ distinction: a goal paid past the top level earns Distinção 1, announced in the summary and shown on the career screen with the next bar');
}

// Unlocks on every level (PLT-31): at level 5 with two UPA shifts, the Fortaleza card shows the level reached and the
// goal at 2/3 in visible text; the third UPA shift opens it, the summary names it, and the menu card is open.
async function unlocksRun() {
  const fail = (msg) => { throw new Error(`unlocks: ${msg}`); };
  const fort = UNITS.find((u) => u.id === 'hospital-fortaleza');
  const upa = UNITS.find((u) => u.id === 'upa-belem');
  const open = async (opts) => {
    const ctx = await browser.newContext(opts);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`unlocks: ${e.message}`));
    await p.goto(`${SITE}?clock=manual`);
    await p.evaluate((k) => localStorage.setItem(k, JSON.stringify({ version: 8, tutorial: 'done', xp: 7000, counters: { cleanStreak: 0, shiftsByType: { upa: 2 } } })), await p.evaluate(() => window.__plantao.saveKey));
    await p.reload();
    return { ctx, p };
  };
  const checkCard = async (p, where) => {
    const card = p.locator(`[data-focus="unit:${fort.id}"]`);
    await card.scrollIntoViewIfNeeded();
    if (!await inScrollBox(card.locator('.lock-goal'))) fail(`${where}: the goal line is not in view`);
    if (!await card.isDisabled()) fail(`${where}: the goal-locked card can be picked`);
    const text = await card.innerText();
    if (!/Nível 5 · Residente R3/.test(text) || !/Nível alcançado/.test(text) || !/Conclua 3 plantões em UPA \(2\/3\)/.test(text)) fail(`${where}: card text: ${text}`);
    if (!/Atende 1,2 milhão de pessoas · Referência regional/.test(text)) fail(`${where}: the card does not show its reach and role: ${text}`);
    const box = await card.boundingBox();
    if (box.x < 0 || box.x + box.width > (p.viewportSize().width + 1)) fail(`${where}: the card is wider than the screen`);
  };

  const { ctx, p } = await open({ viewport: { width: 1366, height: 820 } });
  const arrival = p.locator('.popup.arrival:not(.out)');
  await p.addLocatorHandler(arrival, async () => { await arrival.getByRole('button', { name: 'Depois' }).click(); }, { noWaitAfter: true });
  const event = p.locator('.popup.event:not(.out)');
  await p.addLocatorHandler(event, async () => { await event.getByRole('button', { name: 'Entendi' }).click(); }, { noWaitAfter: true });
  await checkCard(p, 'desktop');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/41a-unlock-goal-card.png` });
  await p.locator(`[data-focus="unit:${upa.id}"]`).click();
  await p.getByRole('button', { name: /Começar plantão/ }).click();
  await p.waitForSelector('.game');
  // the patients arrive just before the end, so none leaves unseen and the coordinator never takes the shift (P2-20):
  // a shift it took over would not count toward the goal
  await p.evaluate(() => { const s = window.__plantao.shift; for (const e of s.encounters) e.arrivedAt = Math.max(e.arrivedAt, s.endsAt - 1); s.advance(s.endsAt - s.clock - 1); window.__plantao.clock.step(10_000); });
  await p.waitForSelector('.modal-back.summary', { timeout: 3000 });
  const line = (await p.locator('.modal-back.summary .unlocked-now').textContent().catch(() => '')) ?? '';
  if (!line.includes(`Nova unidade: ${fort.name} (${fort.city}/${fort.uf})`)) fail(`the summary does not name the unit it opened: "${line}"`);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/41b-unlock-summary.png` });
  await p.locator('[data-step=summary-menu]').click();
  await p.waitForSelector('.menu');
  const card = p.locator(`[data-focus="unit:${fort.id}"]`);
  if (await card.isDisabled() || await card.locator('.lock-info').count()) fail('the Fortaleza card is still locked after the third UPA shift');
  if (await p.evaluate(() => window.__plantao.state.counters.shiftsByType.upa) !== 3) fail('the UPA count is not 3');
  await ctx.close();

  const phone = await open({ ...devices['Pixel 7'] });
  await checkCard(phone.p, 'Pixel 7');
  if (SHOTS) await phone.p.screenshot({ path: `${SHOTS}/41c-unlock-goal-phone.png` });
  await phone.ctx.close();
  console.log('✔ unlocks: a goal-locked card shows level, goal 2/3, reach and role on desktop and Pixel 7; the third UPA shift opens it and the summary names it');
}

// The daily shift (PLT-32), with the goals clock fixed at noon in Brasília: below level 2 the card is locked in
// visible text; at level 2 it names the day's unit, plays to the summary with the result to copy (the clipboard is
// blocked, so the text shows in a box), and the card then says it is done with a streak of 1. The next day a reload
// mid-shift offers it on the resume card, and leaving it ends the attempt; the day after, the streak shows 0.
async function dailyRun() {
  const fail = (msg) => { throw new Error(`daily: ${msg}`); };
  const day0 = Date.UTC(2026, 11, 6, 15);
  const keyOf = (ms) => periodKeys(new Date(ms)).day;
  const open = async (opts, at, save) => {
    const ctx = await browser.newContext(opts);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`daily: ${e.message}`));
    await p.goto(`${SITE}?clock=manual&goalsNow=${at}`);
    if (save) await p.evaluate(([k, v]) => localStorage.setItem(k, v), [await p.evaluate(() => window.__plantao.saveKey), JSON.stringify(save)]);
    await p.reload();
    const arrival = p.locator('.popup.arrival:not(.out)');
    await p.addLocatorHandler(arrival, async () => { await arrival.getByRole('button', { name: 'Depois' }).click(); }, { noWaitAfter: true });
    const event = p.locator('.popup.event:not(.out)');
    await p.addLocatorHandler(event, async () => { await event.getByRole('button', { name: 'Entendi' }).click(); }, { noWaitAfter: true });
    return { ctx, p };
  };
  const card = (p) => p.locator('[data-daily]');
  const stateOf = async (p) => card(p).locator('[data-daily-state]').getAttribute('data-daily-state');
  const inView = async (p, where) => {
    await card(p).scrollIntoViewIfNeeded();
    if (!await inScrollBox(card(p))) fail(`${where}: the card is not in view`);
    const box = await card(p).boundingBox();
    if (box.x < 0 || box.x + box.width > (p.viewportSize().width + 1)) fail(`${where}: the card is wider than the screen`);
  };
  const level2 = { version: 9, tutorial: 'done', xp: 1000 };

  // below level 2: locked, in visible text
  for (const [opts, where] of [[{ viewport: { width: 1366, height: 820 } }, 'desktop'], [{ ...devices['Pixel 7'] }, 'Pixel 7']]) {
    const { ctx, p } = await open(opts, day0, { version: 9, tutorial: 'done', xp: 0 });
    await inView(p, `locked, ${where}`);
    if (await stateOf(p) !== 'locked' || !/Abre no nível 2 · Interno\(a\)/.test(await card(p).innerText())) fail(`${where}: the card is not locked in visible text`);
    if (await card(p).getByRole('button').count()) fail(`${where}: a locked card has a button`);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/42a-daily-locked-${where === 'desktop' ? 'desktop' : 'phone'}.png` });
    await ctx.close();
  }

  // day 0 at level 2: the day's unit, played to the end
  const plan = dailyPlan(keyOf(day0), 2, {});
  const { ctx, p } = await open({ viewport: { width: 1366, height: 820 } }, day0, level2);
  await inView(p, 'open');
  const text0 = await card(p).innerText();
  if (await stateOf(p) !== 'open' || !text0.includes(plan.unit.name) || !/0 dias seguidos · recorde 0/.test(text0)) fail(`the open card: ${text0}`);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/42b-daily-open.png` });
  await card(p).getByRole('button', { name: /Começar o plantão do dia/ }).click();
  await p.waitForSelector('.game');
  const live = await p.evaluate(() => { const s = window.__plantao.shift; return { daily: s.daily, unit: s.unit.id, cases: s.encounters.map((e) => e.base.id) }; });
  if (live.daily !== plan.key || live.unit !== plan.unit.id || JSON.stringify(live.cases) !== JSON.stringify(plan.caseIds)) fail(`the shift is not the day's draw: ${JSON.stringify(live)}`);
  await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('blocked')) } }));
  await p.evaluate(() => { const s = window.__plantao.shift; for (const e of s.encounters) e.arrivedAt = Math.max(e.arrivedAt, s.endsAt - 1); s.advance(s.endsAt - s.clock - 1); window.__plantao.clock.step(10_000); });
  await p.waitForSelector('.modal-back.summary', { timeout: 3000 });
  const done = await p.evaluate(() => window.__plantao.state.daily);
  if (done.day?.status !== 'done' || done.streak.count !== 1 || done.day.marks.length !== 5) fail(`the save after the summary: ${JSON.stringify(done)}`);
  const want = shareText(done.day, 1);
  const share = p.locator('.modal-back.summary .daily-share');
  await share.getByRole('button', { name: 'Copiar resultado' }).click();
  const box = share.locator('textarea');
  await box.waitFor({ state: 'visible' });
  if (await box.inputValue() !== want) fail(`the shared text: ${await box.inputValue()}`);
  if (!want.includes('✖️ ✖️ ✖️ ✖️ ✖️') || /https?:/.test(want)) fail(`the shared text does not mark the 5 unseen patients, or has a link: ${want}`);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/42c-daily-summary.png` });
  await p.locator('[data-step=summary-menu]').click();
  await p.waitForSelector('.menu');
  const text1 = await card(p).innerText();
  if (await stateOf(p) !== 'done' || !/próximo em 12 h 0 min/.test(text1) || !/1 dia seguido · recorde 1/.test(text1)) fail(`the done card: ${text1}`);
  if (await card(p).getByRole('button', { name: /Começar o plantão do dia/ }).count()) fail('the done card can start the daily again');
  await ctx.close();

  // day 1: a reload mid-shift offers it on the resume card; leaving it ends the attempt
  const day1 = day0 + 86_400_000;
  const s1 = await open({ viewport: { width: 1366, height: 820 } }, day1, { ...level2, daily: done });
  if (await stateOf(s1.p) !== 'open' || !/1 dia seguido/.test(await card(s1.p).innerText())) fail('day 1: the card is not open with the streak of 1');
  await card(s1.p).getByRole('button', { name: /Começar o plantão do dia/ }).click();
  await s1.p.waitForSelector('.game');
  await s1.p.evaluate(() => window.__plantao.clock.step(1000));
  await s1.p.reload();
  await s1.p.waitForSelector('.menu');
  if (await stateOf(s1.p) !== 'started') fail('day 1: the card does not say the daily is under way');
  if (!/Plantão do dia em andamento/.test(await s1.p.locator('.resume-card').innerText())) fail('day 1: the resume card does not name the daily');
  await s1.p.getByRole('button', { name: /Retomar plantão/ }).click();
  await s1.p.waitForSelector('.game');
  if (await s1.p.evaluate(() => window.__plantao.shift.daily) !== keyOf(day1)) fail('day 1: the resumed shift lost its day');
  await s1.p.getByRole('button', { name: 'Sair do plantão' }).click();
  if (!/sair encerra a tentativa de hoje/.test(await s1.p.locator('.modal-back').last().innerText())) fail('day 1: the leave dialog does not warn about the attempt');
  await s1.p.getByRole('button', { name: 'Sair', exact: true }).click();
  await s1.p.waitForSelector('.menu');
  const text2 = await card(s1.p).innerText();
  if (await stateOf(s1.p) !== 'left' || !/não concluído/.test(text2) || await card(s1.p).getByRole('button').count()) fail(`day 1: the card after leaving: ${text2}`);
  const after = await s1.p.evaluate(() => window.__plantao.state);
  if (after.activeShift || after.daily.day.status !== 'left') fail('day 1: leaving kept the shift or the attempt');
  if (SHOTS) await s1.p.screenshot({ path: `${SHOTS}/42d-daily-left.png` });
  await s1.ctx.close();

  // day 2: day 1 was not finished, so the streak shows 0 and the best stays 1; the card fits a phone
  const s2 = await open({ ...devices['Pixel 7'] }, day1 + 86_400_000, { ...level2, daily: after.daily });
  await inView(s2.p, 'day 2, Pixel 7');
  if (await stateOf(s2.p) !== 'open' || !/0 dias seguidos · recorde 1/.test(await card(s2.p).innerText())) fail(`day 2: ${await card(s2.p).innerText()}`);
  if (SHOTS) await s2.p.screenshot({ path: `${SHOTS}/42e-daily-phone.png` });
  // another tab used day 2's attempt after this menu was drawn: the start button refuses and the card catches up
  const day2 = keyOf(day1 + 86_400_000);
  await s2.p.evaluate(([k, d]) => { const v = JSON.parse(localStorage.getItem(k)); v.daily.day = { ...v.daily.day, key: d, status: 'left' }; localStorage.setItem(k, JSON.stringify(v)); },
    [await s2.p.evaluate(() => window.__plantao.saveKey), day2]);
  await card(s2.p).getByRole('button', { name: /Começar o plantão do dia/ }).tap();
  await s2.p.waitForSelector('[data-daily-state="left"]', { timeout: 3000 }).catch(() => fail('day 2: a second tab could start the daily again'));
  if (await s2.p.locator('.game').count()) fail('day 2: the stale tab started a shift');
  await s2.ctx.close();
  console.log('✔ daily: locked below level 2; the day\'s draw plays to a summary with the result to copy; done card with streak 1; resume and leave end day 1; streak 0 on day 2 on a phone; a stale tab cannot start it twice');
}

// PLT-140: waiting in the room for a lab test first suggests sending the patient out; an arrival stops the wait and
// its card offers to wait on (the clock holds meanwhile); a patient back from tests shows a patience bar.
async function waitRulesRun(device, label) {
  const ctx = await browser.newContext(device);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`wait rules ${label}: ${e.message}`));
  const fail = (msg) => { throw new Error(`wait rules ${label}: ${msg}`); };
  await p.goto(`${SITE}?clock=manual`);
  await p.evaluate(() => localStorage.setItem(window.__plantao.saveKey, JSON.stringify({ version: 3, tutorial: 'skipped' })));
  await p.reload();
  await p.locator('.unit:not(.locked)').first().click();
  await p.getByRole('button', { name: /Começar plantão/ }).click();
  await p.waitForSelector('.game');
  const s = () => p.evaluate(() => { const x = window.__plantao.shift; return { clock: x.clock, current: x.current?.c.id ?? null, pending: x.current ? x.current.pendingExams(x.clock).map(([, r]) => r.readyAt) : [] }; });
  await p.evaluate(() => {
    const x = window.__plantao.shift;
    x.pendingEvents = [];
    x.unitType = { ...x.unitType, labResultsOnReturn: false }; // lab results come back during the shift (the test menu still says "em dias")
    for (const e of x.upcoming()) { e.arrivedAt = x.endsAt - 1; e._arrivalNotified = true; }
  });
  await p.locator('[data-step=call]').click();
  await p.evaluate(() => { const x = window.__plantao.shift; x.recordHypothesis(x.current.c.diagnosis.options[0].id); });
  await p.getByRole('tab', { name: /Exames/ }).click();
  await p.evaluate(() => document.querySelectorAll('.test-cat').forEach((d) => { d.open = true; }));
  await p.locator('.pane .opt', { hasText: /· (laboratório|resultado em dias)/ }).first().click();
  const t0 = await s();
  const waitHere = p.locator('[data-step=wait-here]');
  await waitHere.click();
  const note = p.locator('.footer-actions .suggest-text');
  if (!(await note.count()) || !/O resultado do exame sai às \d\d:\d\d/.test(await note.textContent())) fail('no suggestion to send the patient out before waiting for a lab test');
  if (!(await inScrollBox(note))) fail('the suggestion is not in view');
  if ((await s()).clock !== t0.clock) fail('the first click on "Aguardar aqui" waited for the lab test');
  if (!/Aguardar aqui mesmo/.test(await waitHere.textContent()) || !(await p.locator('[data-step=send-wait]').count())) fail('the suggestion does not offer both choices');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/15-${label}-suggest-out.png` });
  // a patient arrives before the result: the wait stops there and the card offers to wait on
  const arriveAt = await p.evaluate(() => { const x = window.__plantao.shift; const e = x.upcoming()[0]; e.c = { ...e.c, triage: { ...e.c.triage, priority: 'green' } }; e.arrivedAt = x.clock + 2; e._arrivalNotified = false; return e.arrivedAt; });
  await waitHere.click();
  const keep = p.locator('.popup:not(.out) [data-step=keep-waiting]');
  await keep.waitFor();
  await p.waitForTimeout(600); // the card slides in
  const t1 = await s();
  if (t1.clock !== arriveAt || t1.current !== t0.current || !t1.pending.length) fail(`the wait did not stop at the arrival: ${JSON.stringify(t1)}`);
  if (!(await inScrollBox(keep))) fail('"Continuar aguardando" is not in view');
  await p.evaluate(() => window.__plantao.clock.step(30000));
  if ((await s()).clock !== t1.clock) fail('the clock ran while the arrival card was open');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/15-${label}-arrival-wait-on.png` });
  await keep.click();
  // the new patient waits in the queue: the resumed wait stops one step before they turn impatient
  const edge = await p.evaluate(async () => { const { impatienceAt } = await import('./src/game/shift.js'); const x = window.__plantao.shift; const e = x.queue().find((y) => y.status === 'waiting'); return Math.floor(e.arrivedAt + impatienceAt(e.arrivalPriority)); });
  if (edge >= Math.min(...t1.pending)) fail(`the setup needs the impatience edge (${edge}) before the result (${Math.min(...t1.pending)})`);
  const stopCard = p.locator('.popup.wait-stop:not(.out)');
  await stopCard.waitFor();
  await p.waitForTimeout(600); // the card slides in
  const ts = await s();
  if (ts.clock !== edge || !/Está quase ficando impaciente na fila/.test(await stopCard.textContent())) fail(`no stop before the queue patient turns impatient: ${JSON.stringify({ ts, edge })}`);
  if (!(await inScrollBox(stopCard.locator('[data-step=keep-waiting]')))) fail('"Continuar aguardando" on the stop card is not in view');
  await p.evaluate(() => window.__plantao.clock.step(30000));
  if ((await s()).clock !== edge) fail('the clock ran while the stop card was open');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/15-${label}-wait-stop.png` });
  await stopCard.locator('[data-step=keep-waiting]').click();
  const t2 = await s();
  if (t2.clock !== Math.min(...t1.pending) || t2.current !== t0.current) fail(`"Continuar aguardando" did not resume the wait: ${JSON.stringify({ t1, t2 })}`);
  if (!(await p.locator('.qcard.hit').count())) fail('the patient who turned impatient during the jump is not highlighted');
  // back from tests: once the results are ready, the queue card shows the patience to be called back
  await p.locator('.pane .opt', { hasText: /· (laboratório|resultado em dias)/ }).first().click();
  await p.locator('[data-step=send-wait]').click();
  await p.evaluate(() => { const x = window.__plantao.shift; const e = x.encounters.find((y) => y.status === 'awaiting_results'); x.advance(Math.max(...[...e.requested.values()].map((r) => r.readyAt)) - x.clock); window.__plantao.clock.step(10000); });
  if (!(await p.locator('.qcard .tbar.patience[aria-label="Paciência para ser chamado de volta"]').count())) fail('no patience bar for a patient back from tests');
  console.log(`✔ wait rules (${label}): lab-test suggestion, an arrival and a patient about to lose patience stop the wait, "Continuar aguardando" resumes it, the jump highlights the patient, patience bar after results`);
  await ctx.close();
}

// Difficulty follows the career title (PLT-35): the tier on the start screen and the top bar, the highlight each tier
// keeps, the consultation target, the preceptor's review and its setting, the tier kept on resume, and the level-up note.
async function difficultyRun() {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`difficulty: ${e.message}`));
  const fail = (msg) => { throw new Error(`difficulty: ${msg}`); };
  await p.goto(`${SITE}?clock=manual`);
  const key = await p.evaluate(() => window.__plantao.saveKey);
  const stored = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const seed = async (xp, extra = {}) => {
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify({ version: 7, tutorial: 'skipped', xp, ...extra })]);
    await p.reload();
    await p.waitForSelector('.menu');
  };
  const start = async () => {
    await p.locator('.unit:not(.locked)').first().click();
    await p.getByRole('button', { name: /Começar plantão/ }).click();
    await p.waitForSelector('.game');
    // everyone is waiting from 07:00, so a patient is always there to call and no arrival card opens
    await p.evaluate(() => { const s = window.__plantao.shift; s.pendingEvents = []; for (const e of s.encounters) { e.arrivedAt = 0; e._arrivalNotified = true; } });
    await p.locator('[data-focus=pause]').click(); // a DOM change moves the highlight to the call
    await p.getByRole('button', { name: /Continuar/ }).click();
  };
  const settle = () => p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
  const steps = async () => { await settle(); return p.evaluate(() => [...document.querySelectorAll('.next-step')].map((el) => el.dataset.step)); };
  const call = async () => { await p.locator('.qcard button:not([disabled])').first().click(); await p.waitForFunction(() => window.__plantao.shift.current); };
  const leave = async () => {
    await p.getByRole('button', { name: 'Sair do plantão' }).click();
    await p.getByRole('button', { name: 'Sair', exact: true }).click();
    await p.waitForSelector('.menu');
  };
  // picks the case's answer (or a harmful management) on the Decisão tab and opens the confirmation step
  const decide = async (harmful) => {
    await p.getByRole('tab', { name: /Decisão/ }).click();
    const d = await p.evaluate((bad) => {
      const c = window.__plantao.shift.current.c;
      const cd = bad ? c.conduct.options.find((o) => o.harmful) : c.conduct.options.find((o) => o.kind === 'correct');
      return { dx: c.diagnosis.options.find((o) => o.kind === 'correct').id, cd: cd.id };
    }, harmful);
    await p.locator(`input[name=dx][value="${d.dx}"]`).check();
    await p.locator(`input[name=cd][value="${d.cd}"]`).check();
    await reassessIfNeeded(p);
    await p.getByRole('button', { name: /Finalizar atendimento/ }).click();
  };
  const closeFeedback = async () => {
    await p.locator('.modal-back.feedback .modal h2').click(); // skips a reveal
    await p.locator('[data-step=feedback-next]').click();
    await p.waitForSelector('.modal-back.feedback', { state: 'detached' });
  };

  // Acadêmico(a): supervised, the preceptor on, every highlight, 25% more consultation time
  await seed(0);
  const line = await p.locator('.tier-line').innerText();
  if (!/Supervisionado\(a\)/.test(line) || !/25% mais tempo de consulta/.test(line)) fail(`start screen tier: ${line}`);
  const toggle = p.locator('.preceptor-toggle');
  if (!/recomendada para estudantes/.test(await toggle.innerText()) || !(await toggle.locator('input').isChecked())) fail('the preceptor is not on and recommended for a student');
  await toggle.locator('input').click();
  const ask = p.locator('.modal-back.confirm-preceptor');
  if (!/Desligue só se você já é médico\(a\)/.test(await ask.innerText())) fail('turning the preceptor off does not ask a physician to confirm');
  await ask.getByRole('button', { name: 'Manter ligada' }).click();
  if (!(await toggle.locator('input').isChecked()) || Object.hasOwn((await stored()).settings ?? {}, 'preceptor')) fail('"Manter ligada" changed the setting');
  await start();
  if (await p.locator('.topbar .tier-chip[data-tier=supervised]').count() !== 1) fail('the top bar does not show the supervised tier');
  if (await p.evaluate(() => window.__plantao.shift.encounters.every((e) => e.budgetScale === 1.25)) !== true) fail('supervised target is not 25% wider');
  // finish patients until one has a harmful management: the preceptor signs the others and stops that one once
  let stopped = false, signed = false;
  for (let i = 0; i < 5 && !(stopped && signed); i++) {
    await call();
    if (!(await steps()).some((s) => s.startsWith('tab:'))) fail(`supervised: no chart highlight after the call (${await steps()})`);
    const harmful = !stopped && await p.evaluate(() => window.__plantao.shift.current.c.conduct.options.some((o) => o.harmful));
    await decide(harmful);
    if (harmful) {
      const stop = p.locator('.modal-back.preceptor-stop');
      await stop.waitFor();
      if (!/não assinou/.test(await stop.innerText())) fail('the preceptor stop does not say so');
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/40-preceptor-stop.png` });
      await stop.getByRole('button', { name: 'Rever a decisão' }).click();
      await p.getByRole('button', { name: /Finalizar atendimento/ }).click();
      if (!/já alertou/.test(await p.locator('.modal-back.confirm-finish').innerText())) fail('a second harmful confirm is not warned');
      await p.locator('[data-step=finish-confirm]').click();
      await p.waitForSelector('.modal-back.feedback');
      if (!/Preceptoria barrou conduta danosa/.test(await p.locator('.modal-back.feedback').innerText())) fail('the score does not note the preceptor stop');
      stopped = true;
    } else {
      if (!/assinado pela preceptoria/.test(await p.locator('.modal-back.confirm-finish').innerText())) fail('the preceptor did not sign a safe plan');
      signed = true;
      await p.locator('[data-step=finish-confirm]').click();
      await p.waitForSelector('.modal-back.feedback');
    }
    await closeFeedback();
  }
  if (!stopped || !signed) fail(`the preceptor stopped ${stopped}, signed ${signed}`);
  // a shift in progress keeps its tier when resumed at a higher title
  await p.reload();
  const kept = await stored();
  if (kept.activeShift?.tier !== 'supervised') fail(`saved tier: ${kept.activeShift?.tier}`);
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify({ ...kept, xp: 20000 })]);
  await p.reload();
  await p.locator('.resume-card').getByRole('button', { name: /Retomar plantão/ }).click();
  await p.waitForSelector('.game');
  if (await p.evaluate(() => window.__plantao.shift.tier?.id) !== 'supervised') fail('a resumed shift lost its tier');
  await leave();
  // a physician turns the preceptor off, after the confirmation
  await seed(0);
  await p.locator('.preceptor-toggle input').click();
  await p.locator('.modal-back.confirm-preceptor').getByRole('button', { name: /Sou médico\(a\): desligar/ }).click();
  await p.reload();
  if (await p.locator('.preceptor-toggle input').isChecked() || (await stored()).settings.preceptor !== false) fail('the preceptor did not stay off');

  // Residente R1: board steps only, standard time, the preceptor optional
  await seed(3000);
  if (!/Residente/.test(await p.locator('.tier-line').innerText()) || !/tempo de consulta padrão/.test(await p.locator('.tier-line').innerText())) fail('resident tier line');
  if (!/opcional/.test(await p.locator('.preceptor-toggle').innerText()) || await p.locator('.preceptor-toggle input').isChecked()) fail('a resident\'s preceptor is not optional and off');
  await start();
  if (await p.locator('.topbar .tier-chip[data-tier=resident]').count() !== 1) fail('the top bar does not show the resident tier');
  if (JSON.stringify(await steps()) !== '["call"]') fail(`resident board: ${await steps()}`);
  await call();
  if ((await steps()).length) fail(`resident: a chart highlight ${await steps()}`);
  await leave();

  // Assistente: no highlight, 15% less time, no preceptor
  await seed(19000);
  if (!/15% menos tempo de consulta/.test(await p.locator('.tier-line').innerText())) fail('attending tier line');
  if (await p.locator('.preceptor-toggle').count()) fail('an attending is offered the preceptor');
  await start();
  if ((await steps()).length) fail(`attending: a highlight ${await steps()}`);
  if (await p.evaluate(() => window.__plantao.shift.encounters.every((e) => e.budgetScale === 0.85)) !== true) fail('attending target is not 15% tighter');
  await leave();

  // Interno(a) one case away from R1: the level-up says what changes, from the next shift
  await seed(2499, { settings: { muted: false, preceptor: false } });
  await start();
  await call();
  await decide(false);
  await p.locator('[data-step=finish-confirm]').click();
  await p.waitForSelector('.modal-back.feedback');
  await p.locator('.modal-back.feedback .modal h2').click();
  const note = await p.locator('.modal-back.feedback .tier-change').innerText();
  if (!/vale a partir do próximo plantão/.test(note) || !/Tempo de consulta: 25% mais tempo de consulta → tempo de consulta padrão/.test(note)) fail(`level-up note: ${note}`);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/41-tier-change.png` });
  if (await p.evaluate(() => window.__plantao.shift.tier.id) !== 'supervised') fail('the tier changed mid-shift');
  await ctx.close();
  console.log(`✔ difficulty: supervised (every highlight, +25% time, preceptor signed a safe plan and stopped a harmful one once, kept on resume, off only after a physician confirms), resident (board steps only), attending (no highlight, −15% time), level-up note`);
}

// Splins (P2-20): a wrong case costs one, a right one gives it back, and at 0 Claudio takes over: his card, then a
// summary with no closing bonus and the case XP kept. The same walk-out when the last Splin goes to a patient who
// leaves unseen while another is in the room.
async function splinsRun() {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 820 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`splins: ${e.message}`));
  const fail = (msg) => { throw new Error(`splins: ${msg}`); };
  await p.goto(`${SITE}?clock=manual`);
  // a supervised player with the preceptor's review off (PLT-35): a harmful management goes through at once
  await p.evaluate(() => localStorage.setItem(window.__plantao.saveKey, JSON.stringify({ version: 3, tutorial: 'skipped', settings: { muted: false, preceptor: false } })));
  const start = async () => {
    await p.reload();
    await p.locator('.unit:not(.locked)').first().click();
    await p.getByRole('button', { name: /Começar plantão/ }).click();
    await p.waitForSelector('.game');
    // everyone is waiting from 07:00, so a patient is always there to call and no arrival card opens
    await p.evaluate(() => { for (const e of window.__plantao.shift.encounters) { e.arrivedAt = 0; e._arrivalNotified = true; } });
  };
  const meter = () => p.locator('.topbar .chip.splins').getAttribute('aria-label');
  // finishes the next patient: right, or wrong (harmful when the case has a harmful management)
  const finish = async (right) => {
    await p.locator('[data-step=call]').click();
    await p.getByRole('tab', { name: /Decisão/ }).click();
    const d = await p.evaluate((ok) => {
      const c = window.__plantao.shift.current.c;
      const wrong = (q) => q.options.filter((o) => o.kind !== 'correct' && o.kind !== 'acceptable');
      const cd = ok ? c.conduct.options.find((o) => o.kind === 'correct') : wrong(c.conduct).find((o) => o.harmful) ?? wrong(c.conduct)[0];
      return { dx: (ok ? c.diagnosis.options.find((o) => o.kind === 'correct') : wrong(c.diagnosis)[0]).id, cd: cd.id, harmful: !!cd.harmful };
    }, right);
    await p.locator(`input[name=dx][value="${d.dx}"]`).check();
    await p.locator(`input[name=cd][value="${d.cd}"]`).check();
    await reassessIfNeeded(p);
    await p.getByRole('button', { name: /Finalizar atendimento/ }).click();
    await p.locator('[data-step=finish-confirm]').click();
    await p.waitForSelector('.modal-back.feedback');
    await p.locator('.modal-back.feedback .modal h2').click(); // skips a reveal
    const note = await p.locator('.modal-back.feedback .splin-note').textContent();
    return { ...d, note };
  };
  const next = async () => { await p.locator('[data-step=feedback-next]').click(); await p.waitForSelector('.modal-back.feedback', { state: 'detached' }); };

  await start();
  // a fresh save's first shift has 5 patients (the UBS follow-up waits, PLT-192): 60% of 5 is 3 Splins (P2-26)
  if (await meter() !== 'Splins: 3 de 3') fail(`start: ${await meter()}`);
  let r = await finish(false);
  if (!/−1 Splin/.test(r.note) || !/2 de 3/.test(r.note)) fail(`wrong case note: ${r.note}`);
  if (r.harmful !== await p.locator('.modal-back.feedback .splin-note.harmful').count() > 0) fail('a harmful management is not marked');
  await next();
  if (await meter() !== 'Splins: 2 de 3') fail(`after a wrong case: ${await meter()}`);
  if (!await p.locator('.topbar .chip.splins .splin.fx-loss').count()) fail('the lost gem does not animate');
  // the meter opens the details: by click, then by keyboard; the clock holds while they are open
  const clockAt = () => p.evaluate(() => window.__plantao.shift.clock);
  await p.locator('.topbar button.chip.splins').click();
  const info = p.locator('.modal-back.splins-modal');
  await info.waitFor({ timeout: 3000 });
  const it = await info.textContent();
  if (!/2 de 3/.test(it) || !/Neste plantão/.test(it) || !/−1 · Caso errado/.test(it) || !/coordenador assume/.test(it)) fail(`details: ${it}`);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/39-splins-details.png` });
  const held = await clockAt();
  await p.evaluate(() => window.__plantao.clock.step?.(5_000));
  if (await clockAt() !== held) fail('the clock ran under the Splins details');
  await p.keyboard.press('Escape');
  await info.waitFor({ state: 'detached' });
  if (!await p.evaluate(() => document.activeElement?.matches('.topbar button.chip.splins'))) fail('the focus did not return to the Splins meter');
  await p.keyboard.press('Enter');
  await info.waitFor({ timeout: 3000 });
  await p.keyboard.press('Escape');
  await info.waitFor({ state: 'detached' });
  r = await finish(true);
  if (!/\+1 Splin/.test(r.note) || !await p.locator('.modal-back.feedback .splin-note.gain.rv').count()) fail(`right case note: ${r.note}`);
  await next();
  if (await meter() !== 'Splins: 3 de 3') fail(`after a right case: ${await meter()}`);
  await finish(false); await next();
  if (await meter() !== 'Splins: 2 de 3') fail(`after another wrong case: ${await meter()}`);
  await finish(false); await next();
  if (await meter() !== 'Splins: 1 de 3') fail(`after a third wrong case: ${await meter()}`);
  // one Splin left, so the last patient's wrong case runs them out
  const xpBefore = await p.evaluate(() => window.__plantao.state.xp);
  r = await finish(false);
  const xpCase = await p.evaluate(() => window.__plantao.state.xp);
  if (!/Seus Splins acabaram/.test(r.note)) fail(`last Splin note: ${r.note}`);
  if (await p.locator('[data-step=feedback-next]').textContent() !== 'Encerrar plantão') fail('the feedback does not close the shift');
  await p.locator('[data-step=feedback-next]').click();
  const card = p.locator('.popup.coordinator');
  await card.waitFor({ timeout: 3000 });
  const text = await card.textContent();
  if (!text.includes('Avaliando os casos conduzidos por você no plantão, observei que foram cometidos lapsos de conduta além do adequado. Por este motivo, solicito cobertura imediata para o seu plantão e assumirei suas funções a partir de agora.') || !/Claudio/.test(text)) fail(`coordinator card: ${text}`);
  if (!await card.locator('svg .c-alert').count()) fail('Claudio has no figure or alert marks');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/40-coordinator.png` });
  if (await p.locator('.modal-back.summary').count()) fail('the summary opened under the coordinator card');
  await card.getByRole('button', { name: 'Deixar o plantão' }).click();
  const summary = p.locator('.modal-back.summary');
  await summary.waitFor({ timeout: 3000 });
  const st = await summary.textContent();
  if (!/Plantão assumido pela coordenação/.test(st) || !/coordenador Claudio assumiu o plantão/.test(st)) fail(`summary: ${st}`);
  if (!/sem bônus[\s\S]*\+0/.test(await summary.locator('li.closing-bonus').textContent())) fail('the summary paid a closing bonus');
  const after = await p.evaluate(() => ({ xp: window.__plantao.state.xp, badges: window.__plantao.state.badges }));
  if (after.xp !== xpCase || xpCase < xpBefore) fail(`XP: before ${xpBefore}, case ${xpCase}, after the summary ${after.xp}`);
  if (after.badges.includes('perfect_shift') || after.badges.includes('primum_non_nocere')) fail('a walk-out gave a shift-wide badge');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/41-walkout-summary.png` });
  await summary.getByRole('button', { name: 'Voltar ao menu' }).click();

  // the last Splin goes to a patient who leaves unseen, while another is in the room
  await start();
  await p.locator('[data-step=call]').click();
  const gone = await p.evaluate(() => {
    const s = window.__plantao.shift;
    s.splins = 1;
    const e = s.queue().find((x) => x.status === 'waiting');
    e.c = { ...e.c, triage: { ...e.c.triage, priority: 'green' } };
    e.base = { ...e.base, deterioration: null };
    e.arrivedAt = s.clock - 1000;
    window.__plantao.clock.step(10_000);
    return { name: e.c.patient.name, walkedOut: !!s.walkedOut, current: s.current };
  });
  if (!gone.walkedOut || gone.current) fail(`a patient leaving did not walk out: ${JSON.stringify(gone)}`);
  await p.locator('.popup.coordinator').waitFor({ timeout: 3000 });
  if (await p.locator('.modal-back.summary').count()) fail('the summary opened under the coordinator card (left)');
  await p.keyboard.press('Escape'); // Escape closes the card too: the shift still ends
  await p.locator('.modal-back.summary').waitFor({ timeout: 3000 });
  if (!(await p.locator('.modal-back.summary').textContent()).includes(gone.name)) fail('the summary does not list the patient who left');
  if (await p.evaluate(() => JSON.parse(localStorage.getItem(window.__plantao.saveKey)).activeShift) !== null) fail('a walk-out left a saved shift');
  await ctx.close();
  console.log('✔ Splins: −1 for a wrong case, +1 back for a right one, the coordinator at 0 (cases and a patient who left), summary with no bonus and the case XP kept');
}

if (errors.length) { console.error('Console errors:\n' + errors.join('\n')); process.exit(1); }
console.log('E2E OK');

// Intro trailer (P4-07): the first visit shows it and "Pular" ends it, a later visit goes straight to the menu,
// "Ver trailer" replays it, a key or a tap ends it, the sound stops with it, and reduced motion shows a still.
async function trailerRun() {
  const vp = { width: 1366, height: 820 };
  const ctx = await rawNewContext({ viewport: vp });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(`trailer: ${e.message}`));
  const overlay = p.locator('.trailer');
  const state = () => p.evaluate(() => window.__plantao.trailer);
  // the first visit opens on a start screen: nothing plays before its button
  const watch = overlay.getByRole('button', { name: /Assistir ao trailer/ });
  await p.goto(SITE);
  await watch.waitFor();
  if (!await p.evaluate(() => document.getElementById('app').inert)) throw new Error('P4-07: the menu stays usable under the trailer');
  if ((await state()).sounding) throw new Error('P4-07: the start screen played sound before its button');
  if (await p.locator('.trailer-caption').textContent()) throw new Error('P4-07: the trailer ran behind the start screen');
  if (await p.evaluate(() => document.activeElement?.textContent) !== '▶ Assistir ao trailer') throw new Error('P4-07: the start button is not focused');
  await overlay.getByRole('button', { name: 'Pular' }).click();
  await overlay.waitFor({ state: 'detached' });
  if (await p.evaluate(() => document.getElementById('app').inert)) throw new Error('P4-07: the menu stays inert after the trailer');
  // a first visit that watches: the button starts the picture and the sound; a key then ends it
  await p.evaluate(() => localStorage.removeItem(`${window.__plantao.saveKey}.trailer`));
  await p.reload();
  // started with Enter held down: its auto-repeat does not end the trailer it started
  await watch.focus();
  await p.keyboard.down('Enter');
  await p.keyboard.down('Enter');
  await p.keyboard.up('Enter');
  await p.waitForFunction(() => document.querySelector('.trailer-caption')?.textContent);
  if (!await overlay.count()) throw new Error('P4-07: a held Enter on the start button ended the trailer');
  if (!(await state()).sounding) throw new Error('P4-07: "Assistir ao trailer" started no sound');
  await p.keyboard.press('Escape');
  await overlay.waitFor({ state: 'detached' });
  // a later visit
  await p.reload();
  await p.waitForSelector('.unit');
  await p.waitForTimeout(300);
  if (await overlay.count()) throw new Error('P4-07: a later visit showed the trailer again');
  // replay from the menu; a key ends it, takes the sound with it and does not press the button again
  const replay = p.getByRole('button', { name: /Ver trailer/ });
  await replay.click();
  await overlay.waitFor();
  if (!(await state()).sounding) throw new Error('P4-07: the replay has no sound');
  await p.keyboard.press('Space');
  await overlay.waitFor({ state: 'detached' });
  if ((await state()).sounding) throw new Error('P4-07: the sound kept going after the skip');
  await p.waitForTimeout(300);
  if (await overlay.count()) throw new Error('P4-07: the key that ended the trailer also started it again');
  if (await p.evaluate(() => document.activeElement?.dataset.focus) !== 'trailer') throw new Error('P4-07: focus did not return to "Ver trailer"');
  // Enter held down on "Pular": its auto-repeat must not press "Ver trailer" again
  await replay.click();
  await overlay.waitFor();
  await p.keyboard.down('Enter');
  await p.keyboard.down('Enter');
  await p.keyboard.up('Enter');
  await p.waitForTimeout(300);
  if (await overlay.count()) throw new Error('P4-07: a held Enter started the trailer again');
  // a tap on the picture ends it, and does not reach the menu underneath
  await replay.click();
  await overlay.waitFor();
  await p.locator('.trailer-canvas').click({ position: { x: 300, y: 420 } });
  await overlay.waitFor({ state: 'detached' });
  if (await p.locator('.unit.selected').count()) throw new Error('P4-07: the tap that ended the trailer selected a unit');
  // left alone, it plays to the title and closes by itself
  await replay.click();
  await p.locator('.trailer-title').waitFor({ timeout: 16000 });
  await overlay.waitFor({ state: 'detached', timeout: 8000 });
  if ((await state()).sounding) throw new Error('P4-07: the sound kept going after the end');
  await ctx.close();

  // reduced motion: a still with the title and "Continuar"
  const rctx = await rawNewContext({ viewport: vp, reducedMotion: 'reduce' });
  const rp = await rctx.newPage();
  rp.on('pageerror', (e) => errors.push(`trailer (reduced motion): ${e.message}`));
  await rp.goto(SITE);
  await rp.locator('.trailer.still .trailer-title').waitFor();
  const frame = () => rp.evaluate(() => document.querySelector('.trailer-canvas').toDataURL());
  const a = await frame();
  await rp.waitForTimeout(400);
  if (await frame() !== a) throw new Error('P4-07: the reduced-motion trailer still moves');
  await rp.locator('.trailer').getByRole('button', { name: 'Continuar' }).click();
  await rp.locator('.trailer').waitFor({ state: 'detached' });
  await rctx.close();

  // a phone: the start screen shows (a phone rule once hid it) and its button starts the trailer
  const pctx = await rawNewContext({ ...devices['Pixel 7'] });
  const pp = await pctx.newPage();
  pp.on('pageerror', (e) => errors.push(`trailer (phone): ${e.message}`));
  await pp.goto(SITE);
  await pp.locator('.trailer').getByRole('button', { name: /Assistir ao trailer/ }).tap();
  await pp.waitForFunction(() => document.querySelector('.trailer-caption')?.textContent);
  await pp.locator('.trailer').getByRole('button', { name: 'Pular' }).tap();
  await pp.locator('.trailer').waitFor({ state: 'detached' });
  await pctx.close();
  console.log('✔ intro trailer: start screen, watch with sound, skip, later visit, replay, key, tap, end, reduced motion, phone');
}
