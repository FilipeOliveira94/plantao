// Release schedules (P0-09): which milestone a run checks, when the "Release vX.Y.Z ready" notice opens,
// and what it says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decide, milestoneFor, noticeRequest, noticeTitle, DEV_URL, LABEL } from './release-ready.mjs';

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

test('counts come from the issues, not the milestone counters, and PRs do not count', () => {
  assert.equal(decide(ready({ milestone: ms({ open_issues: 1 }) })).open, true, 'a stale counter does not hold the notice');
  assert.equal(decide(ready({ issues: [...closed, { number: 6, state: 'open', pull_request: {} }] })).open, true, 'an open PR does not hold it');
});

test('each reason to skip', () => {
  const reason = (over) => { const d = decide(ready(over)); assert.equal(d.open, false); return d.reason; };
  assert.match(reason({ title: null }), /no milestone/);
  assert.match(reason({ title: 'Backlog' }), /not a vX\.Y\.Z milestone/);
  assert.match(reason({ title: 'v0.2' }), /not a vX\.Y\.Z milestone/);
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
  assert.ok(r.body.includes('git tag -a v0.2.0 origin/main -m "v0.2.0"'));
  assert.ok(r.body.includes('git push origin v0.2.0'));
  assert.ok(r.body.includes('https://github.com/o/r/milestone/1'));
});

test('the notice stays out of the milestone and carries the release label', () => {
  const r = noticeRequest(ms(), []);
  assert.deepEqual(Object.keys(r).sort(), ['body', 'labels', 'title']);
  assert.deepEqual(r.labels, [LABEL]);
});
