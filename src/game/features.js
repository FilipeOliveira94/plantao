// The "Sugestões" screen's data and the feature-request link (PLT-110). No DOM.
import { FEATURES, FEATURE_STATUSES } from '../data/features.js';

const REPO_URL = 'https://github.com/FilipeOliveira94/plantao';
// GitHub applies the label only for accounts that can triage the repo; the title prefix marks the rest.
export const FEATURE_LABEL = 'type:user-requested';

/** The features grouped by status, in FEATURE_STATUSES order; empty groups are left out. */
export const featureGroups = (features = FEATURES) => FEATURE_STATUSES
  .map((s) => ({ ...s, items: features.filter((f) => f.status === s.key) }))
  .filter((g) => g.items.length);

/** The feature's GitHub issue. */
export const featureIssueUrl = (f) => `${REPO_URL}/issues/${f.issue}`;

/** A new GitHub issue, prefilled as a feature request from the game version the player runs. */
export function featureRequestUrl(version) {
  const body = [
    '**O que você gostaria de ver no jogo?**',
    '',
    '',
    '**Como isso ajudaria no jogo (ou no seu plantão)?**',
    '',
    '',
    `**Versão do jogo:** ${version}`,
  ].join('\n');
  return `${REPO_URL}/issues/new?${new URLSearchParams({ title: '[Sugestão] ', labels: FEATURE_LABEL, body })}`;
}
