---
status: backlog
severity: medium
labels: Post,bug
code:
  - web-application/client/components/posts/Post/Post.js
  - web-application/client/components/posts/TextWithMentions/TextWithMentions.js
---

## A Link Cut Off by "Show More" Goes to the Wrong Page

A post longer than 1,000 characters is shown up to its 1,000th, with "Show
More." below. If a link runs across that point, the part before it is still
made into a link, to an address that's been cut short.
`https://example.com/articles/a-long-title` can become a link to
`https://example.com/articles/`. A mention can be cut the same way, and become
a mention of someone else.

`Post` cuts the text with `substring(0, 1000)` before `TextWithMentions` looks
for links in it.

Possible fix: cut at the last space before 1,000 characters, or have
`TextWithMentions` find the links in the whole text and then stop at the
limit.
