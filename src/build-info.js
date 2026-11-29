// Which build this is (P0-08): 'release' at the root of the site and locally, 'dev' for main under /dev/.
// tools/build-site.mjs replaces this file in the dev build and in a release built from its tag (P0-10):
// `version` is the release's tag, `base` the release a dev build builds on. The repository copy stays the
// release default; with no version, the game shows the newest entry of src/data/changelog.js.
export const BUILD = { channel: 'release', commit: null, version: null, base: null };
