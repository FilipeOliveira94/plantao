// The version the game shows and the one-time "new" mark (P0-10). No DOM.
import { CHANGELOG } from '../data/changelog.js';

export const VERSION_RE = /^v\d+\.\d+\.\d+$/;
/** The newest changelog entry's version. */
export const latestVersion = () => CHANGELOG[0].version;
/** The version a build shows: the tag it was built from, or the newest changelog entry for a local run. */
export const shownVersion = (build) => build.version ?? latestVersion();
/** The dev badge: its commit, and the release it builds on when the build found one. */
export const devBadgeText = (build) => `dev · ${build.commit.slice(0, 7)}${build.base ? `, depois da ${build.base}` : ''}`;
/** Whether the menu marks "Novidades" as new: the player has not opened it since the newest entry. */
export const hasNews = (seen) => seen !== latestVersion();
/** "2026-11-29" → "29/11/2026". */
export const dateLabel = (iso) => iso.split('-').reverse().join('/');
