// Random patient names (PLT-229). A shift draws a name per patient from the pools in src/data/names.js, fitting the
// case's sex and age group, and the case in play carries it: `patient.name` and every place the case text names the
// patient. A newborn written as "RN de <mother> (<child>)" keeps that notation: the mother's name is drawn too and
// replaces the companion's, and the child's name is drawn or left out. No DOM.
import { GIVEN_NAMES, SURNAMES, KNOWN_PEOPLE } from '../data/names.js';

const KNOWN = new Set(KNOWN_PEOPLE);
/** Longest full name a draw makes, so a queue card or a toast never gets a much longer name than the cases have. */
export const MAX_NAME = 28;
// a drawn piece: letters and single spaces, capped (a snapshot or a save carries it back)
const PIECE = /^\p{L}+(?: \p{L}+)*$/u;
const MAX_PIECE = 40;
const PARTICLES = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
const RN = /^RN de (.+?)(?: \(([^)]+)\))?$/;

const firstWord = (name) => name.split(' ')[0];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** `s` as a whole word: \b is ASCII-only, so accented names need letter lookarounds. */
const wordRe = (s, flags = 'u') => new RegExp(`(?<!\\p{L})${esc(s)}(?!\\p{L})`, flags);

/** Age group of a case's `patient.age` ("6 dias", "4 meses", "1 ano e 6 meses", "58 anos"): child, adult or older. */
export function ageGroup(age) {
  const m = /(\d+)\s*anos?(?!\p{L})/u.exec(age);
  const years = m ? Number(m[1]) : 0;
  return years < 18 ? 'child' : years < 50 ? 'adult' : 'older';
}

/** The case's name as written: `{ kind: 'rn', mother, child }` for "RN de …", else `{ kind: 'plain', name }`. */
export function writtenName(c) {
  const rn = RN.exec(c.patient.name);
  return rn ? { kind: 'rn', mother: rn[1], child: rn[2] ?? null } : { kind: 'plain', name: c.patient.name };
}

/** Maps every string of `v` through `f`, except references (author names are not the patient's). */
function mapStrings(v, f) {
  if (typeof v === 'string') return f(v);
  if (Array.isArray(v)) return v.map((x) => mapStrings(x, f));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'references' ? x : mapStrings(x, f)]));
  return v;
}

/** Every text of the case outside `patient`, joined: what the player reads about this patient. */
function caseText(c) {
  const out = [];
  mapStrings({ ...c, patient: null }, (s) => { out.push(s); return s; });
  return out.join('\n');
}

/** [written, drawn] pairs for a draw, longest written text first. */
function swaps(c, draw) {
  const w = writtenName(c);
  if (w.kind === 'rn') {
    const out = [[w.mother, draw.mother]];
    if (w.child && draw.child) out.push([w.child, draw.child]);
    return out;
  }
  const words = w.name.split(' ');
  const out = [[w.name, `${draw.given} ${draw.surname}`]];
  // the text calls the patient by the leading given name(s): "Ana Clara", "Pedro" for Pedro Henrique
  for (let k = words.length - 1; k >= 1; k--) {
    if (!PARTICLES.has(words[k - 1])) out.push([words.slice(0, k).join(' '), draw.given]);
  }
  return out;
}

/** The full name a draw gives the case. */
function drawnName(c, draw) {
  if (writtenName(c).kind === 'rn') return `RN de ${draw.mother}${draw.child ? ` (${draw.child})` : ''}`;
  return `${draw.given} ${draw.surname}`;
}

const piece = (v) => typeof v === 'string' && v.length <= MAX_PIECE && PIECE.test(v);

/** True when `draw` is a well-formed draw for case `c` (a snapshot or a save may carry anything back). */
export function validDraw(c, draw) {
  if (!draw || typeof draw !== 'object' || Array.isArray(draw)) return false;
  const w = writtenName(c);
  if (w.kind === 'rn') {
    if (!piece(draw.mother) || !(draw.child === null || piece(draw.child))) return false;
    // a child's name the text uses cannot be left out
    return !(w.child && !draw.child && wordRe(w.child).test(caseText(c)));
  }
  return piece(draw.given) && piece(draw.surname);
}

/** A checked copy of `draw` for case `c` with only its own keys (a save may carry extra ones), or null. */
export function cleanDraw(c, draw) {
  if (!validDraw(c, draw)) return null;
  return writtenName(c).kind === 'rn' ? { mother: draw.mother, child: draw.child } : { given: draw.given, surname: draw.surname };
}

/** The case with a drawn name: `patient.name`, the companion's name (the mother of a newborn) and every text that
 *  names the patient, whole words only. Returns the case itself for no draw or a malformed one. */
export function namedCase(c, draw) {
  if (!draw || !validDraw(c, draw)) return c;
  const pairs = swaps(c, draw);
  const map = new Map(pairs);
  const re = new RegExp(`(?<!\\p{L})(?:${pairs.map(([from]) => esc(from)).join('|')})(?!\\p{L})`, 'gu');
  const swap = (s) => s.replace(re, (m) => map.get(m));
  const { patient, ...rest } = c;
  const companion = patient.companion ? { ...patient.companion, name: swap(patient.companion.name) } : undefined;
  return { ...mapStrings(rest, swap), patient: { ...patient, name: drawnName(c, draw), ...(companion ? { companion } : {}) } };
}

/** The name a draw shows for case `c`, or the case's own name for no draw. */
export const nameFor = (c, draw) => namedCase(c, draw).patient.name;

/**
 * Draws a name for case `c` from `rnd`, or null when the case keeps its own. `taken` holds the first given names
 * already used in the shift (patients and companions); the draw adds its own. A given name is never one the case
 * text already uses for someone else (a companion, a classmate, a doctor in a hand-off).
 */
export function drawName(c, rnd, taken) {
  const w = writtenName(c);
  const text = caseText(c);
  const own = new Set((w.kind === 'rn' ? [w.mother, w.child ?? ''] : [w.name]).join(' ').split(' '));
  const used = new Set([...`${text}\n${w.kind === 'rn' ? '' : c.patient.companion?.name ?? ''}`.matchAll(/\p{Lu}\p{Ll}+/gu)]
    .map((m) => m[0]).filter((x) => !own.has(x)));
  const pick = (list) => {
    const ok = list.filter((g) => !taken.has(firstWord(g)) && g.split(' ').every((x) => !used.has(x)));
    if (!ok.length) return null;
    const g = ok[Math.floor(rnd() * ok.length)];
    taken.add(firstWord(g));
    return g;
  };
  const pool = GIVEN_NAMES[c.patient.sex];
  if (!pool) return null;

  if (w.kind === 'rn') {
    const mother = pick(GIVEN_NAMES.F.adult);
    if (!mother) return null;
    const needed = !!w.child && wordRe(w.child).test(text);
    const child = needed || rnd() < 0.5 ? pick(pool.child) : null;
    return needed && !child ? null : { mother, child };
  }

  const given = pick(pool[ageGroup(c.patient.age)]);
  if (!given) return null;
  const firsts = SURNAMES.filter((s) => !KNOWN.has(`${given} ${s}`));
  const one = firsts[Math.floor(rnd() * firsts.length)];
  const rest = SURNAMES.filter((s) => s !== one);
  const two = rest[Math.floor(rnd() * rest.length)];
  // some adults carry two surnames; fewer children do in the cases
  const both = rnd() < (ageGroup(c.patient.age) === 'child' ? 0.3 : 0.5) && `${given} ${one} ${two}`.length <= MAX_NAME;
  return { given, surname: both ? `${one} ${two}` : one };
}
