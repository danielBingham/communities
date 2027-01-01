---
status: backlog
priority: unprioritized
labels: Post,PostComment,feature
gh-issue: 395
code:
  - web-application/client/components/posts/TextWithMentions/TextWithMentions.js
---

## Bold and Italic Text

Let people use a little Markdown in posts and comments: bold and italic at
least. It could be the start of a rich text editor later.

`TextWithMentions` only finds links and mentions. Posts are also shown as
plain text in notifications, emails and link previews of posts, which would
have to take the marks out. Existing posts with an asterisk or an underscore
in them shouldn't change, so it may need to apply only to new ones.
