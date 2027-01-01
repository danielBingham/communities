---
status: backlog
priority: unprioritized
labels: News,Post,feature
gh-issue: 564
code:
  - packages/backend/services/NewsService.js
  - web-application/client/components/about/NewsForm/NewsForm.js
---

## Post News to the Platform Too

GitHub's issue asks for the News page to match the Info and Announcement posts
on the platform. Since then the News page has been rebuilt with posts of its
own, kept in a file and written from the admin dashboard (#587, #589).

So they're still two places. To say something in both, an admin has to write
it twice. What's left to decide is whether publishing news should also make an
Announcement, linking to it.
