// Which build this is (P0-08): 'release' at the root of the site and locally, 'dev' for main under /dev/.
// tools/build-site.mjs replaces this file in the dev build; the repository copy stays the release default.
export const BUILD = { channel: 'release', commit: null };
