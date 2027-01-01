---
status: resolved
severity: low
labels: foundation,mobile,bug
code:
  - package.json
  - web-application/package.json
---

## Capacitor Plugins Differ Between the Apps and the Client

Three Capacitor packages are declared at different versions in the root,
where `npx cap sync` puts their native code into the iOS and Android apps,
and in `web-application`, whose copy the client bundles:

| Package | Root (native) | `web-application` (client) |
| ------- | ------------- | -------------------------- |
| `@capacitor/core` | 7.4.2 | 7.4.3 |
| `@capacitor/push-notifications` | 7.0.6 | 7.0.3 |
| `@capgo/capacitor-updater` | 7.8.7 | 7.0.36 |

So the client calls a plugin's JavaScript from one release, and the app
answers with the native code from another. Nothing has been seen to go
wrong, but nothing makes sure they agree. The updater is the furthest
apart, and it's the one that installs live updates.

Possible fix: declare the same versions in both, or only at the root if the
client can use the root's copies, as part of the next Capacitor upgrade.

## Resolution

Fixed under communities-infrastructure#31, in
`security-31-apps-capacitor-critical-advisories`.

`web-application` now declares the same version of every Capacitor package as
the root, so npm installs one copy of each. `@capacitor/core` moved to 7.6.11
in both. For the other two, `web-application` moved to the version the apps
already had: `@capacitor/push-notifications` 7.0.6 and
`@capgo/capacitor-updater` 7.8.7. Nothing checks that they stay the same;
[Mobile](../../../../../architecture/mobile.md#native-projects-and-plugins)
asks for it.
