// Release schedules (P0-09): each planned release is a GitHub milestone named vX.Y.Z. When its last issue
// closes, this opens a "Release vX.Y.Z ready" issue for Filipe, who pushes the tag (README, "Cut a release").
// It never tags or deploys. Run by .github/workflows/release-ready.yml; locally:
//   node tools/release-ready.mjs --milestone v0.2.0 --dry-run
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const VERSION = /^v\d+\.\d+\.\d+$/;
export const LABEL = 'release';
export const DEV_URL = 'https://filipeoliveira94.github.io/plantao/dev/';
export const noticeTitle = (version) => `Release ${version} ready`;

/** The milestone title a run checks. On `demilestoned` the issue no longer has one: the removed milestone is
 *  the event's own `milestone`. Returns null when there is nothing to check. */
export function milestoneFor(eventName, payload, input) {
  if (eventName === 'workflow_dispatch') return input?.trim() || null;
  if (eventName !== 'issues') return null;
  if (payload.action === 'demilestoned') return payload.milestone?.title ?? null;
  if (payload.action === 'closed') return payload.issue?.milestone?.title ?? null;
  return null;
}

/** Whether to open the notice. `milestone` is the API object (or null when no milestone has that title),
 *  `issues` its issues and PRs in any state, `tagExists` whether a tag of that name exists, `notices` the
 *  earlier notices for it, open or closed. Counts come from `issues`, not the milestone's own counters,
 *  which can lag the event that started the run. */
export function decide({ title, milestone, issues = [], tagExists, notices }) {
  const skip = (reason) => ({ open: false, reason });
  if (!title) return skip('no milestone');
  if (!VERSION.test(title)) return skip(`"${title}" is not a vX.Y.Z milestone`);
  if (!milestone) return skip(`no milestone named ${title}`);
  if (milestone.state !== 'open') return skip(`milestone ${title} is closed`);
  const own = issues.filter((i) => !i.pull_request);
  const open = own.filter((i) => i.state === 'open').length;
  if (open > 0) return skip(`${open} open issue${open === 1 ? '' : 's'} in ${title}`);
  if (!own.length) return skip(`milestone ${title} has no issues`);
  if (tagExists) return skip(`tag ${title} already exists; if it was a rollback, rename the milestone to the next free version`);
  if (notices.length) return skip(`notice already opened: #${notices[0].number}`);
  return { open: true, reason: `every issue in ${title} is closed` };
}

/** The changelog group an issue's notes go in, from its labels: bug → correcoes, P6 content → casos. */
export function changelogGroup(issue) {
  const labels = (issue.labels ?? []).map((l) => (typeof l === 'string' ? l : l.name));
  if (labels.includes('bug')) return 'correcoes';
  if (labels.includes('P6 content')) return 'casos';
  return 'novidades';
}

// a backtick becomes \u0060, so a title cannot close the Markdown code fence around the draft
const jsString = (text) => JSON.stringify(String(text).replace(/\s+/g, ' ').trim()).replace(/`/g, '\\u0060');

/** A draft entry for the top of src/data/changelog.js (P0-10): the milestone's issue titles, grouped by label,
 *  to rewrite as pt-BR player notes before tagging. Titles go through JSON.stringify: they are untrusted text. */
export function changelogDraft(version, issues, date) {
  const own = issues.filter((i) => !i.pull_request).sort((a, b) => a.number - b.number);
  const group = (key) => {
    const notes = own.filter((i) => changelogGroup(i) === key).map((i) => `        ${jsString(i.title)},`);
    return notes.length ? [`      ${key}: [`, ...notes, '      ],'] : [`      ${key}: [],`];
  };
  return [
    '  {',
    `    version: ${JSON.stringify(version)},`,
    `    date: ${JSON.stringify(date)},`,
    '    notes: {',
    ...group('novidades'),
    ...group('correcoes'),
    ...group('casos'),
    '    },',
    '  },',
  ].join('\n');
}

/** The notice issue. It carries the `release` label and no milestone, or the milestone would never empty. */
export function noticeRequest(milestone, issues, date = new Date().toISOString().slice(0, 10)) {
  const v = milestone.title;
  const list = issues
    .filter((i) => !i.pull_request)
    .sort((a, b) => a.number - b.number)
    .map((i) => `- #${i.number} ${String(i.title).replace(/\s+/g, ' ').trim()}`);
  const body = [
    `Every issue in milestone [${v}](${milestone.html_url}) is closed.`,
    '',
    '**Issues**',
    ...list,
    '',
    '**Draft changelog entry** (P0-10): paste it at the top of `CHANGELOG` in `src/data/changelog.js` and rewrite',
    'each title as a short pt-BR note for players. Move notes between groups as needed; a group may stay empty.',
    '',
    '```js',
    changelogDraft(v, issues, date),
    '```',
    '',
    '**Before tagging**',
    `- In one PR: add the entry above, run \`npm run changelog\`, and set \`"version": "${v.slice(1)}"\` in \`package.json\`. Merge it.`,
    `- Play the dev build at ${DEV_URL}.`,
    '- Check that CI passed on the `main` commit you tag.',
    '',
    '**Tag the release** (README, "Cut a release"; only Filipe pushes release tags):',
    '',
    '```bash',
    'git fetch origin',
    `git tag -a ${v} origin/main -m "${v}"`,
    `git push origin ${v}`,
    '```',
    '',
    `Then close milestone ${v} and this issue.`,
    '',
    'Opened by `.github/workflows/release-ready.yml` (P0-09).',
  ].join('\n');
  return { title: noticeTitle(v), body, labels: [LABEL] };
}

function api(repo, token) {
  return async (method, path, body) => {
    const res = await fetch(`https://api.github.com/repos/${repo}${path}`, {
      method,
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 404 && method === 'GET') return null;
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
    return res.json();
  };
}

/** Every page of a list endpoint. */
async function all(call, path) {
  const out = [];
  for (let page = 1; ; page++) {
    const rows = await call('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    out.push(...(rows ?? []));
    if (!rows || rows.length < 100) return out;
  }
}

async function main(argv) {
  const arg = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  const dryRun = argv.includes('--dry-run');
  const repo = arg('--repo') ?? process.env.GITHUB_REPOSITORY ?? 'FilipeOliveira94/plantao';
  const token = process.env.GITHUB_TOKEN || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  const eventName = arg('--milestone') ? 'workflow_dispatch' : process.env.GITHUB_EVENT_NAME;
  const payload = process.env.GITHUB_EVENT_PATH ? JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')) : {};
  const title = milestoneFor(eventName, payload, arg('--milestone') ?? process.env.MILESTONE);
  const call = api(repo, token);

  let verdict = decide({ title, milestone: null, tagExists: false, notices: [] });
  let milestone = null;
  let issues = [];
  if (title && VERSION.test(title)) {
    milestone = (await all(call, '/milestones?state=all')).find((m) => m.title === title) ?? null;
    const tagExists = (await call('GET', `/git/ref/tags/${encodeURIComponent(title)}`)) !== null;
    issues = milestone ? await all(call, `/issues?milestone=${milestone.number}&state=all`) : [];
    // by title alone, so a notice whose label was removed still counts
    const notices = (await all(call, '/issues?state=all')).filter((i) => !i.pull_request && i.title === noticeTitle(title));
    verdict = decide({ title, milestone, issues, tagExists, notices });
  }
  console.log(`${verdict.open ? 'open' : 'skip'}: ${verdict.reason}`);
  if (!verdict.open) return;

  const request = noticeRequest(milestone, issues);
  if (dryRun) { console.log(`\n${request.title}\n\n${request.body}`); return; }
  await call('POST', '/labels', { name: LABEL, color: '0e8a16', description: 'Release ready notice (P0-09)' }).catch(() => {}); // 422 when it exists
  const issue = await call('POST', '/issues', request);
  console.log(`opened #${issue.number}: ${issue.html_url}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exit(1); });
}
