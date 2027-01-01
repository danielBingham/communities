---
status: backlog
severity: medium
labels: foundation,mobile,task
code:
  - package.json
  - web-application/package.json
  - ios/
  - android/
---

## Capacitor 7 Is Out of Support

Support for Capacitor 7 ended on 8 December 2026
([support policy](https://capacitorjs.com/docs/main/reference/support-policy)),
so the next problem found in it may not be fixed. The apps are on 7.6.11, the
latest 7.

It's also what keeps us on Xcode 26. iOS 27 refuses to open an app built with
Xcode 27 unless it uses the scene life cycle, and Capacitor only does from
8.5. The App Store will ask for Xcode 27 at some point: it began to ask for
Xcode 26 in April 2026.

Possible fix: move to Capacitor 8, which gets fixes until 30 May 2027. That's a
major version for every plugin, and it needs:

- iOS 15 and Android 7 or later, which only drops Android 6.
- A `SceneDelegate`, a scene in each target's `Info.plist`, and a method in
  `AppDelegate.swift`
  ([Updating to 8.5](https://capacitorjs.com/docs/updating/8-5)).
  `npx cap migrate` only does this for projects like Capacitor's template, and
  ours has three targets.
- A look at `@capgo/capacitor-updater`'s new defaults. From 7.8.7 to 7.54 it
  added a limit on the whole of a download on iOS (`responseTimeout`, 20
  seconds unless it's set), HTTP/3 downloads, and reports of crashes and
  JavaScript errors to Capgo.
- A test of both apps on devices, live updates above all: a version that can't
  update itself can only be fixed through the app stores.
