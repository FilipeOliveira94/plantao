// The approved disclaimer and privacy note (P0-03, docs/LEGAL-REVIEW.md) reach the game word for word (P0-04),
// and player text names Manchester only in the no-affiliation sentence.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ABOUT, SHORT_NOTICE } from '../src/data/about.js';

const ROOT = new URL('..', import.meta.url).pathname;
const doc = readFileSync(join(ROOT, 'docs/LEGAL-REVIEW.md'), 'utf8');
const section = doc.split(/^## Disclaimer and privacy note.*$/m)[1].split(/^## /m)[0];

/** The blockquote right after the line that starts with `label`, as paragraphs of markdown. */
function quoteAfter(label) {
  const lines = section.split('\n');
  let i = lines.findIndex((l) => l.startsWith(label));
  assert.ok(i > -1, `no "${label}" in the doc`);
  while (!lines[i].startsWith('>')) i++;
  const quote = [];
  for (; i < lines.length && lines[i].startsWith('>'); i++) quote.push(lines[i].replace(/^> ?/, ''));
  return quote.join('\n').split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
}
const links = (md) => [...md.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => ({ text: m[1], href: m[2] }));
const plain = (md) => md.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const segText = (parts) => parts.map((p) => (typeof p === 'string' ? p : p.text)).join('');

test('the full version matches the approved text, paragraph by paragraph', () => {
  const approved = quoteAfter('**Full version');
  const game = [];
  for (const s of ABOUT.sections) game.push(s.heading, ...s.paragraphs);
  game.push(`${ABOUT.contact.label} ${segText(ABOUT.contact.parts)}`);
  assert.deepEqual(game, approved.map(plain));
});

test('the Contato line gives the issues link and the email, as links', () => {
  const contact = quoteAfter('**Full version').at(-1);
  assert.doesNotMatch(doc, /\[canal escolhido/, 'the placeholder is filled in');
  const want = [
    { text: 'github.com/FilipeOliveira94/plantao/issues', href: 'https://github.com/FilipeOliveira94/plantao/issues' },
    { text: 'filipeoliveira94@hotmail.com', href: 'mailto:filipeoliveira94@hotmail.com' },
  ];
  assert.deepEqual(links(contact), want);
  assert.deepEqual(ABOUT.contact.parts.filter((p) => typeof p !== 'string'), want);
});

test('the short version matches the approved text', () => {
  assert.deepEqual([SHORT_NOTICE], quoteAfter('**Short version').map(plain));
});

/** Every .js file under src/, relative to src. */
function jsFiles(dir, prefix = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory()
    ? jsFiles(join(dir, e.name), `${prefix}${e.name}/`)
    : e.name.endsWith('.js') ? [`${prefix}${e.name}`] : []));
}

test('player text names Manchester only in the no-affiliation sentence', () => {
  const src = join(ROOT, 'src');
  const hits = [];
  for (const f of jsFiles(src)) {
    const code = readFileSync(join(src, f), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '') // block comments
      .replace(/(^|\s)\/\/.*$/gm, '$1'); // line comments (a URL's "://" has no space before it)
    for (const m of code.matchAll(/Manchester/g)) hits.push(`${f}: …${code.slice(Math.max(0, m.index - 60), m.index + 20)}…`);
  }
  assert.equal(hits.length, 1, hits.join('\n'));
  assert.match(hits[0], /^data\/about\.js: .*fluxogramas do Sistema Manchester/);
});
