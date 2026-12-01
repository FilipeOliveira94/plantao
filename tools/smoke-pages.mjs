// Post-deploy smoke check of the Pages site (P0-04, P0-08, P0-12). It passes only when the live site is the one this
// run deployed: dev's deploy-run.txt names the run, production's build info names the release tag, dev's names the
// run's commit and that tag as its base, and both pages answer with robots noindex, their script and stylesheet.
// Pages caches for 10 minutes (max-age=600), so every request carries its own query and no-cache.
// Usage (the deploy job): PAGE_URL DEPLOY_RUN DEV_COMMIT RELEASE_TAG [RELEASE_VERSIONED=false] node tools/smoke-pages.mjs

import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

/** What is wrong with the live site, or [] when it is the expected deploy. */
async function problemsOf({ url, run, devCommit, tag, checkVersion, attempt, fetchImpl }) {
  const problems = [];
  const get = async (path) => {
    const u = new URL(path, url);
    u.searchParams.set('smoke', `${run}-${attempt}`);
    try {
      const res = await fetchImpl(u, { headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(15_000) });
      return res.ok ? await res.text() : (problems.push(`${path || '/'}: HTTP ${res.status}`), null);
    } catch (e) {
      problems.push(`${path || '/'}: ${e.message}`);
      return null;
    }
  };
  const page = async (dir) => {
    const html = await get(dir);
    if (html != null && !html.includes('<meta name="robots" content="noindex"')) problems.push(`${dir || '/'}: no robots noindex`);
    await get(`${dir}src/main.js`);
    await get(`${dir}styles.css`);
    return get(`${dir}src/build-info.js`);
  };

  const release = await page('');
  if (release != null) {
    if (!release.includes("channel: 'release'")) problems.push("production build info: not channel 'release'");
    if (checkVersion && !release.includes(`version: '${tag}'`)) problems.push(`production build info: not version '${tag}'`);
  }
  const dev = await page('dev/');
  if (dev != null) {
    if (!dev.includes(`"commit":"${devCommit}"`)) problems.push(`dev build info: not commit ${devCommit}`);
    if (!dev.includes(`"base":"${tag}"`)) problems.push(`dev build info: not base ${tag}`);
  }
  const marker = await get('dev/deploy-run.txt');
  if (marker != null && marker.trim() !== run) problems.push(`dev/deploy-run.txt: run ${marker.trim()}, not ${run} (an older deploy is live)`);
  return problems;
}

/** Retries until the live site is this run's deploy. Returns { ok, problems } with the last try's problems. */
export async function smokeCheck({ url, run, devCommit, tag, checkVersion = true, tries = 30, delayMs = 10_000, fetchImpl = fetch, log = console.log }) {
  if (!url.endsWith('/')) url += '/';
  let problems = [];
  for (let attempt = 1; attempt <= tries; attempt++) {
    problems = await problemsOf({ url, run, devCommit, tag, checkVersion, attempt, fetchImpl });
    if (problems.length === 0) return { ok: true, problems };
    log(`Try ${attempt}/${tries}: ${problems.join('; ')}`);
    if (attempt < tries) await new Promise((r) => setTimeout(r, delayMs));
  }
  return { ok: false, problems };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { PAGE_URL, DEPLOY_RUN, DEV_COMMIT, RELEASE_TAG, RELEASE_VERSIONED } = process.env;
  if (!PAGE_URL || !DEPLOY_RUN || !DEV_COMMIT || !RELEASE_TAG) {
    console.error('::error::smoke-pages needs PAGE_URL, DEPLOY_RUN, DEV_COMMIT and RELEASE_TAG');
    process.exit(2);
  }
  const checkVersion = RELEASE_VERSIONED !== 'false';
  const { ok, problems } = await smokeCheck({ url: PAGE_URL, run: DEPLOY_RUN, devCommit: DEV_COMMIT, tag: RELEASE_TAG, checkVersion });
  if (!ok) {
    console.error(`::error::The live site is not this deploy: ${problems.join('; ')}`);
    process.exit(1);
  }
  console.log(`Published: ${PAGE_URL} (release ${RELEASE_TAG}${checkVersion ? '' : ', a build from before P0-10 with no version'}) and dev/ (main at ${DEV_COMMIT}, run ${DEPLOY_RUN}) answer with robots noindex, their script, stylesheet and build info.`);
}
