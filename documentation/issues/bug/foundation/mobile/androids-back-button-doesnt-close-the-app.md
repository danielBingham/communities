---
status: backlog
severity: high
labels: foundation,mobile,bug
gh-issue: 474
code:
  - web-application/client/lib/hooks/useAppState.js
---

## Android's Back Button Doesn't Close the App

On Android, pressing back on the first page does nothing. Most apps close
there, or go to the background.

`@capacitor/app` takes over the back button. Without a `backButton` listener
it goes back a page when there is one, and otherwise does nothing
(`AppPlugin.java`, `handleOnBackPressed()`). We don't add a listener.

This is from the plugin's code: I haven't run it on a device.

Possible fix: listen for `backButton`, and call `App.minimizeApp()` when
`canGoBack` is false and `window.history.back()` when it's true. It could also
close an open modal or menu first. It's web code, so it reaches the app as a
live update, but test it on a device.
