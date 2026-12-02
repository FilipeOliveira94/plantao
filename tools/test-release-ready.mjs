// Release schedules (P0-09): which milestone a run checks, when the "Release vX.Y.Z ready" notice opens,
// and what it says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decide, milestoneFor, noticeRequest, noticeTitle, changelogDraft, changelogGroup, markdownDraft, versionOf, DEV_URL, LABEL } from './release-ready.mjs';

const ms = (over = {}) => ({ number: 1, title: 'v0.2.0', state: 'open', open_issues: 0, closed_issues: 3, html_url: 'https://github.com/o/r/milestone/1', ...over });
const closed = [{ number: 1, state: 'closed' }, { number: 2, state: 'closed' }];
const ready = (over = {}) => ({ title: 'v0.2.0', milestone: ms(), issues: closed, tagExists: false, notices: [], ...over });

test('a closed issue points to its own milestone, or to none', () => {
  assert.equal(milestoneFor('issues', { action: 'closed', issue: { milestone: { title: 'v0.2.0' } } }), 'v0.2.0');
  assert.equal(milestoneFor('issues', { action: 'closed', issue: { milestone: null } }), null);
});

test('a demilestoned issue points to the milestone it left, not its own (now null)', () => {
  assert.equal(milestoneFor('issues', { action: 'demilestoned', issue: { milestone: null }, milestone: { title: 'v0.2.1' } }), 'v0.2.1');
});

test('a manual run checks the title it was given; other events check nothing', () => {
  assert.equal(milestoneFor('workflow_dispatch', {}, ' v0.3.0 '), 'v0.3.0');
  assert.equal(milestoneFor('workflow_dispatch', {}, ''), null);
  assert.equal(milestoneFor('issues', { action: 'opened', issue: { milestone: { title: 'v0.2.0' } } }), null);
  assert.equal(milestoneFor('push', {}), null);
});

test('the notice opens only when every issue of an open vX.Y.Z milestone is closed and nothing was done yet', () => {
  assert.deepEqual(decide(ready()), { open: true, reason: 'every issue in v0.2.0 is closed' });
});

test('a milestone titled by value (epics framework) names its version first', () => {
  assert.equal(versionOf('v0.3.0 Keep the player'), 'v0.3.0');
  assert.equal(versionOf('  v1.0.0 First final release '), 'v1.0.0');
  assert.equal(versionOf('v0.2.0'), 'v0.2.0', 'a plain version still works');
  for (const t of ['v0.3.0Keep', 'v0.3 Keep the player', 'Keep the player v0.3.0', 'Later', '', null]) assert.equal(versionOf(t), null, String(t));
  const title = 'v0.3.0 Keep the player';
  assert.deepEqual(decide(ready({ title, milestone: ms({ title }) })), { open: true, reason: `every issue in ${title} is closed` });
  assert.match(decide(ready({ title, milestone: ms({ title }), tagExists: true })).reason, /^tag v0\.3\.0 already exists/);
});

test('counts come from the issues, not the milestone counters, and PRs do not count', () => {
  assert.equal(decide(ready({ milestone: ms({ open_issues: 1 }) })).open, true, 'a stale counter does not hold the notice');
  assert.equal(decide(ready({ issues: [...closed, { number: 6, state: 'open', pull_request: {} }] })).open, true, 'an open PR does not hold it');
});

test('each reason to skip', () => {
  const reason = (over) => { const d = decide(ready(over)); assert.equal(d.open, false); return d.reason; };
  assert.match(reason({ title: null }), /no milestone/);
  assert.match(reason({ title: 'Backlog' }), /not a vX\.Y\.Z milestone/);
  assert.match(reason({ title: 'v0.2' }), /not a vX\.Y\.Z milestone/);
  assert.match(reason({ title: 'Later' }), /not a vX\.Y\.Z milestone/);
  assert.match(reason({ milestone: null }), /no milestone named v0\.2\.0/);
  assert.match(reason({ milestone: ms({ state: 'closed' }) }), /is closed/);
  assert.equal(reason({ issues: [...closed, { number: 3, state: 'open' }, { number: 4, state: 'open' }] }), '2 open issues in v0.2.0');
  assert.equal(reason({ issues: [...closed, { number: 3, state: 'open' }] }), '1 open issue in v0.2.0');
  assert.match(reason({ issues: [] }), /has no issues/);
  assert.match(reason({ issues: [{ number: 5, state: 'closed', pull_request: {} }] }), /has no issues/);
  assert.match(reason({ tagExists: true }), /tag v0\.2\.0 already exists/);
  assert.match(reason({ notices: [{ number: 42 }] }), /#42/);
});

test('the notice lists the issues, points to the dev build and gives the tag commands', () => {
  const issues = [
    { number: 145, title: 'P2-16: Companions drawn\nas who they are' },
    { number: 140, title: 'P1-14: Waiting and test-time rule gaps' },
    { number: 152, title: 'feat: a PR in the milestone', pull_request: {} },
  ];
  const r = noticeRequest(ms(), issues);
  assert.equal(r.title, noticeTitle('v0.2.0'));
  assert.equal(r.title, 'Release v0.2.0 ready');
  assert.match(r.body, /- #140 P1-14: Waiting and test-time rule gaps\n- #145 P2-16: Companions drawn as who they are/);
  assert.doesNotMatch(r.body, /#152/);
  assert.ok(r.body.includes(DEV_URL));
  assert.ok(r.body.includes('git tag -a v0.2.0 origin/main^2 -m "v0.2.0"'), 'tags the release PR commit, as the README says');
  assert.ok(r.body.includes('git push origin v0.2.0'));
  assert.ok(r.body.includes('https://github.com/o/r/milestone/1'));
});

test('a value-named milestone gives a version-only notice title and tag, and the full title elsewhere', () => {
  const title = 'v0.3.0 Keep the player';
  const r = noticeRequest(ms({ title }), [{ number: 1, title: 'PLT-1: A thing' }], '2026-12-03');
  assert.equal(r.title, 'Release v0.3.0 ready');
  assert.ok(r.body.includes(`Every issue in milestone [${title}](`));
  assert.ok(r.body.includes('git tag -a v0.3.0 origin/main^2 -m "v0.3.0"'));
  assert.ok(r.body.includes('git push origin v0.3.0'));
  assert.ok(r.body.includes(`Then close milestone ${title} and this issue.`));
  assert.ok(r.body.includes('"version": "0.3.0"'));
  assert.ok(r.body.includes("version: \"v0.3.0\","), 'the pt-BR draft carries the version only');
});

test('the notice stays out of the milestone and carries the release label', () => {
  const r = noticeRequest(ms(), []);
  assert.deepEqual(Object.keys(r).sort(), ['body', 'labels', 'title']);
  assert.deepEqual(r.labels, [LABEL]);
});

// P0-10: the notice carries a draft changelog entry
const draftIssues = [
  { number: 9, title: 'P2-30: Fix "quotes", a \\ and a ``` fence', labels: [{ name: 'bug' }] },
  { number: 3, title: 'P6-09: New asthma case', labels: [{ name: 'P6 content' }] },
  { number: 5, title: 'P3-40:  A  new screen', labels: [] },
  { number: 7, title: 'a PR', pull_request: {} },
];

test('the draft groups titles by label: a fix → correcoes, the case library → casos, the rest → novidades', () => {
  assert.equal(changelogGroup({ labels: [{ name: 'type:fix' }, { name: 'epic:presentation' }] }), 'correcoes');
  assert.equal(changelogGroup({ labels: [{ name: 'type:planned' }, { name: 'epic:case-library' }] }), 'casos');
  assert.equal(changelogGroup({ labels: [{ name: 'type:fix' }, { name: 'epic:case-library' }] }), 'correcoes', 'a fix to a case is a fix');
  assert.equal(changelogGroup({ labels: [{ name: 'type:user-requested' }, { name: 'epic:progression' }] }), 'novidades');
  assert.equal(changelogGroup(draftIssues[0]), 'correcoes');
  assert.equal(changelogGroup(draftIssues[1]), 'casos');
  assert.equal(changelogGroup(draftIssues[2]), 'novidades');
  assert.equal(changelogGroup({ labels: ['bug'] }), 'correcoes', 'labels as plain names');
});

test('the draft is a changelog entry that parses as JavaScript, titles kept verbatim and PRs left out', () => {
  const draft = changelogDraft('v0.2.1', draftIssues, '2026-12-01');
  const entry = new Function(`return (${draft.trim().replace(/,$/, '')});`)();
  assert.deepEqual(entry, {
    version: 'v0.2.1',
    date: '2026-12-01',
    notes: {
      novidades: ['P3-40: A new screen'],
      correcoes: ['P2-30: Fix "quotes", a \\ and a ``` fence'],
      casos: ['P6-09: New asthma case'],
    },
  });
  assert.doesNotMatch(draft, /`/, 'no backtick can close the Markdown fence');
});

test('the notice shows the draft in a js block and the steps before tagging', () => {
  const { body } = noticeRequest(ms({ title: 'v0.2.1' }), draftIssues, '2026-12-01');
  assert.ok(body.includes(`\`\`\`js\n${changelogDraft('v0.2.1', draftIssues, '2026-12-01')}\n\`\`\`\n`));
  assert.match(body, /src\/data\/changelog\.js/);
  assert.doesNotMatch(body, /npm run changelog/);
  assert.ok(body.includes(`\`\`\`markdown\n${markdownDraft('v0.2.1', draftIssues, '2026-12-01')}\n\`\`\`\n`));
  assert.match(body, /CHANGELOG\.md/);
  assert.match(body, /"version": "0\.2\.1"/);
  assert.ok(body.indexOf('Draft changelog entry') < body.indexOf('git tag -a'), 'the draft comes before the tag commands');
});

test('the CHANGELOG.md draft is English Markdown: version, date, value, then the groups that have titles', () => {
  const md = markdownDraft('v0.3.0 Keep the player', draftIssues, '2026-12-03');
  assert.equal(md, [
    '## v0.3.0 (2026-12-03)',
    '', '### Added', '', '- P3-40: A new screen',
    '', '### Fixed', '', '- P2-30: Fix "quotes", a \\ and a \'\'\' fence',
    '', '### Cases', '', '- P6-09: New asthma case',
  ].join('\n'));
  assert.doesNotMatch(md, /`/, 'no backtick can close the Markdown fence');
  assert.equal(markdownDraft('v0.2.0', [{ number: 1, title: 'x', labels: [] }], '2026-11-29'), '## v0.2.0 (2026-11-29)\n\n### Added\n\n- x');
});
