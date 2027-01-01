---
status: backlog
priority: unprioritized
labels: Post,GroupPost,feature
gh-issue: 379
code:
  - web-application/server/controllers/PostController.js
  - packages/backend/daos/PostDAO.js
  - web-application/client/components/posts/PostList/PostList.js
---

## Search Posts

Let people search posts, in groups most of all. `GET /posts` has no text
search. People and groups can be searched, with PostgreSQL's trigram indexes.
Posts are longer, so they'd need its full text search, and an index.
