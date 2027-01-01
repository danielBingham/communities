---
status: backlog
priority: unprioritized
labels: User,Authentication,events,feature
gh-issue: 384
code:
  - web-application/client/components/authentication/EmailConfirmationForm/EmailConfirmationForm.js
  - web-application/server/controllers/TokenController.js
  - packages/backend/events
---

## Know When an Email Is Confirmed Somewhere Else

People often open the link in the confirmation email in a different browser
from the one they registered in, or in a browser rather than the app. The page
they registered on goes on asking them to confirm until they reload it, so
some think it didn't work.

`patchTokens()` could send an event to the user's other sockets when it
confirms them, and the page could move on. It was put off in February 2026
until the events system had been looked at again. Asking the server every few
seconds, or when the page is looked at again, would be simpler and enough.
