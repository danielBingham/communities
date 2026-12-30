---
status: backlog
severity: low
labels: foundation,mobile,task
code:
  - capacitor.config.js
---

## The Apps Send Usage Statistics to Capgo

`@capgo/capacitor-updater`, which installs the apps' live updates, reports to
its makers at `plugin.capgo.app/stats` when an app is opened, left or updated:
a random ID for the device, and the versions of the app, the web client and the
operating system. It does by default, with `autoUpdate` off too. Our Privacy
Statement lists Capgo as a provider.

We don't have a Capgo account, so we don't see these statistics, and live
updates don't need them: they come from our own server.

Possible fix: set `statsUrl: ''` for `CapacitorUpdater` in
`capacitor.config.js`, which turns them off, in the next store release. Apps
that haven't been updated keep sending them, so leave Capgo in the Privacy
Statement until those are gone.
