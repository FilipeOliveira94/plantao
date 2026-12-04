// The "Sugestões" screen's data and the feature-request link (PLT-110). No DOM.
import { FEATURES, FEATURE_STATUSES } from '../data/features.js';

const REPO_URL = 'https://github.com/FilipeOliveira94/plantao';
// The issue form .github/ISSUE_TEMPLATE/feature-request.yml sets the title prefix and the label
// (type:user-requested) for every account; the URL prefills its `version` field.
export const FEATURE_FORM = 'feature-request.yml';

/** The features grouped by status, in FEATURE_STATUSES order; empty groups are left out. */
export const featureGroups = (features = FEATURES) => FEATURE_STATUSES
  .map((s) => ({ ...s, items: features.filter((f) => f.status === s.key) }))
  .filter((g) => g.items.length);

/** The feature's GitHub issue. */
export const featureIssueUrl = (f) => `${REPO_URL}/issues/${f.issue}`;

/** A new GitHub issue from the feature-request form, prefilled with the game version the player runs. */
export const featureRequestUrl = (version) => `${REPO_URL}/issues/new?${new URLSearchParams({ template: FEATURE_FORM, version })}`;
