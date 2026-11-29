// Content rules check (P0-06): case data names drugs by their DCB generic name, never by a brand, and carries
// no ® or ™ sign. Rule 9 in docs/MEDICAL-CONTENT.md. The list is short on purpose: brands common in Brazilian
// prescribing and self-medication, especially for drugs the cases use. Real people, copied tables, triage
// flowcharts and logos (rules 8, 10–12) have no cheap check; the checklist covers them. Used by
// tools/validate-cases.mjs.
export const BRANDS = [
  'Aerolin', 'Allegra', 'Alivium', 'Amoxil', 'Aspirina', 'Atrovent', 'Bactrim', 'Benzetacil', 'Berotec', 'Buscopan',
  'Cataflam', 'Clavulin', 'Clenil', 'Decadron', 'Dorflex', 'Dormonid', 'Dramin', 'Fenergan', 'Flagyl', 'Floratil',
  'Gardenal', 'Glifage', 'Hidantal', 'Hidraplex', 'Imosec', 'Keflex', 'Lantus', 'Luftal', 'Marevan', 'Neosaldina',
  'Nisulid', 'Novalgina', 'Pedialyte', 'Plasil', 'Polaramine', 'Predsim', 'Profenid', 'Puran', 'Rivotril', 'Rocefin',
  'Selozok', 'Seretide', 'Sorine', 'Symbicort', 'Tramal', 'Tylenol', 'Ventolin', 'Voltaren', 'Xarelto',
];

const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const BRAND_RE = BRANDS.map((b) => [b, new RegExp(`\\b${fold(b)}s?\\b`)]);
const SIGNS = ['®', '™'];

/** Every string under `value` (objects and arrays, any depth), checked for brand names and trademark signs.
 *  Returns one message per hit, prefixed with the field path from `path`. */
export function contentIssues(value, path = '') {
  const issues = [];
  const walk = (v, p) => {
    if (typeof v === 'string') {
      const folded = fold(v);
      for (const [brand, re] of BRAND_RE) if (re.test(folded)) issues.push(`${p}: brand name "${brand}" (use the DCB generic name, rule 9)`);
      for (const sign of SIGNS) if (v.includes(sign)) issues.push(`${p}: trademark sign "${sign}" (rule 9)`);
    } else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) walk(x, p ? `${p}.${k}` : k);
    }
  };
  walk(value, path);
  return issues;
}
