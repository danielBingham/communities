---
status: backlog
severity: high
labels: Notification,bug
code:
  - web-application/client/components/notifications/NotificationMenu/NotificationMenu.js
  - web-application/client/components/notifications/NotificationMenu/NotificationMenu.css
---

## The Notification Menu Covers the Desktop Notifications Question

In a browser that hasn't been asked before, the app asks "Show desktop
notifications?" under the notification bell as soon as a page loads. Opening
the notification menu draws the menu over the question, in the same place. For
a user with a notification or more, that hides its "No" and "Yes" buttons, and
they can't be clicked until the menu closes.

Possible fixes:

- Hide the question while the menu is open.
- Show the question inside the menu, above the notifications.
