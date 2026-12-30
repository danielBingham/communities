---
status: backlog
severity: low
labels: foundation,mobile,bug
code:
  - assets/
  - icons/
---

## Generating Icons Stops at the Web Icons

`npx capacitor-assets generate` makes the iOS and Android icons and splash
screens, and the web icons in `icons/`, then fails looking for a web app
manifest we don't have, `www/manifest.json`. The images are all made by then.
It did the same on `@capacitor/assets` 3.0.5.

Version 4 also writes some of the images a little differently from the ones we
have, so running it shows them as changed when `assets/` hasn't.

Possible fix: run it with `--ios --android`, and say so in
`documentation/architecture/mobile.md`, if we don't use the web icons.
