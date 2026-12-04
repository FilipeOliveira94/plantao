// The "Sugestões" screen (PLT-110): every entry is complete, shipped features are not listed, and the request
// link opens the feature-request form, which labels the issue.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEATURES, FEATURE_STATUSES } from '../src/data/features.js';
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

test('no shipped features; a scheduled feature names its milestone version, a requested one none', () => {
  assert.ok(!STATUS.includes('done'), 'a shipped feature leaves the list for "Novidades"');
  for (const f of FEATURES) {
    if (f.status === 'requested') assert.equal(f.version, undefined, `#${f.issue}: a requested feature has no version`);
    else assert.match(f.version, VERSION_RE, `#${f.issue}: version`);
  }
});

test('groups follow the status order and hold every entry once', () => {
  const groups = featureGroups();
  assert.deepEqual(groups.map((g) => g.key), STATUS.filter((k) => FEATURES.some((f) => f.status === k)));
  assert.equal(groups.reduce((n, g) => n + g.items.length, 0), FEATURES.length);
  assert.deepEqual(featureGroups([{ issue: 1, status: 'requested', title: 'x' }]).map((g) => g.key), ['requested']);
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
