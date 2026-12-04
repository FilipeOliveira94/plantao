// The "Sugestões" screen (PLT-110): every entry is complete and points at a real release or milestone, and the
// request link opens a prefilled issue with the feature-request label.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEATURES, FEATURE_STATUSES } from '../src/data/features.js';
import { CHANGELOG } from '../src/data/changelog.js';
import { readFileSync } from 'node:fs';
import { featureGroups, featureRequestUrl, featureIssueUrl, FEATURE_FORM } from '../src/game/features.js';
import { VERSION_RE } from '../src/game/changelog.js';

const STATUS = FEATURE_STATUSES.map((s) => s.key);

test('every entry has an issue, a known status and a pt-BR title', () => {
  assert.ok(FEATURES.length > 0);
  for (const f of FEATURES) {
    assert.ok(Number.isInteger(f.issue) && f.issue > 0, `${f.title}: issue`);
    assert.ok(STATUS.includes(f.status), `#${f.issue}: status ${f.status}`);
    assert.ok(typeof f.title === 'string' && f.title.trim() === f.title && f.title.length > 0, `#${f.issue}: title`);
  }
  const issues = FEATURES.map((f) => f.issue);
  assert.equal(new Set(issues).size, issues.length, 'an issue listed twice');
});

test('a done feature names the release it shipped in; a scheduled one its milestone version', () => {
  const released = new Set(CHANGELOG.map((e) => e.version));
  for (const f of FEATURES) {
    if (f.status === 'done') assert.ok(released.has(f.version), `#${f.issue}: ${f.version} is not in the changelog`);
    else if (f.status === 'requested') assert.equal(f.version, undefined, `#${f.issue}: a requested feature has no version`);
    else assert.match(f.version, VERSION_RE, `#${f.issue}: version`);
  }
});

test('groups follow the status order and hold every entry once', () => {
  const groups = featureGroups();
  assert.deepEqual(groups.map((g) => g.key), STATUS.filter((k) => FEATURES.some((f) => f.status === k)));
  assert.equal(groups.reduce((n, g) => n + g.items.length, 0), FEATURES.length);
  assert.deepEqual(featureGroups([{ issue: 1, status: 'done', title: 'x' }]).map((g) => g.key), ['done']);
});

test('the request link opens the feature-request form, which sets the label, and prefills the version', () => {
  const url = new URL(featureRequestUrl('v9.9.9'));
  assert.equal(url.origin + url.pathname, 'https://github.com/FilipeOliveira94/plantao/issues/new');
  assert.equal(url.searchParams.get('template'), FEATURE_FORM);
  assert.equal(url.searchParams.get('version'), 'v9.9.9');
  const form = readFileSync(new URL(`../.github/ISSUE_TEMPLATE/${FEATURE_FORM}`, import.meta.url), 'utf8');
  assert.match(form, /^labels: \["type:user-requested"\]$/m, 'the form applies the label');
  assert.match(form, /^title: "\[Sugestão\] "$/m);
  assert.match(form, /^\s+id: version$/m, 'the form has the version field the URL fills');
  assert.equal(featureIssueUrl({ issue: 110 }), 'https://github.com/FilipeOliveira94/plantao/issues/110');
});
