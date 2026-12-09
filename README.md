# aliquotTime site

A draft brand site for aliquotTime, made as plain HTML and CSS for GitHub Pages.

- `index.html`: the home page
- `roadmap.html`: the Roadmap (built from `tools/content/roadmap.mjs`)
- `help/`: the help pages (built from the platform, see below)
- `styles.css`: the styles. The part after the PAGES marker is written by `tools/build.mjs`
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`: the tab and home-screen icons
- `og-image.png`: the picture shown when the link is shared
- `404.html`: the page for addresses that don't exist
- the `noindex` tag on every page asks search engines not to list the site

## Building

`node tools/build.mjs` writes `roadmap.html` and every page under `help/`, and keeps the
top-bar menu the same on every page. `node tools/help/guard.mjs` then checks every built page
for email addresses, one organization's own words and the marker the made-up test bookings carry, and fails if it
finds any. It reads every file git would publish, since GitHub Pages serves `tools/` too.

## Help pages

Nothing about a feature is written by hand. The text comes from the platform itself:

- `tools/help/extract.py PLATFORM_CHECKOUT` reads every setting (name, help, choices,
  default), the instrument-type rules, the Settings sections and tabs, and the walkthrough
  steps, into `tools/help/data/platform.json`.
- `tools/help/extract-labels.mjs PLATFORM_CHECKOUT` reads the app's words for each choice
  into `tools/help/data/labels.json`.
- The guides and the pictures are taken from a local copy of the app that runs on made-up
  data, and land in `tools/help/data/guides.json`, `tools/help/data/shots.json` and
  `help/img/`. Each picture is checked for real names and addresses before it is saved.

Settings whose text names one organization's own systems are left off until the platform
words them generally; the build prints which ones. `tools/help/data/` stays local (see
`.gitignore`): it holds what was read from the platform, including those settings, and the
private word list the build and the guard read. Only the built pages are published.

Preview locally with `python3 -m http.server` in this folder.
