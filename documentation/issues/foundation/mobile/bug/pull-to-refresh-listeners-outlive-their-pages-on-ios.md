---
status: backlog
severity: low
labels: foundation,mobile,bug
code:
  - web-application/client/components/ui/Refresher/Refresher.js
---

## Pull to Refresh Listeners Outlive Their Pages on iOS

`Refresher` listens for touches on the page's body, and should stop when its page
goes away. On iOS it never does: its cleanup checks
`Capacitor.getPlatform !== 'ios'`, without calling `getPlatform`, which is
always true, so it returns before it removes the listener.

Each page with pull to refresh leaves a listener behind when you leave it. They
do nothing, since each checks that its `Refresher` is still showing, but they
add up until the app is restarted.

Possible fix: remove the check from the cleanup. The effect already returns
before it adds the listener on other platforms.
