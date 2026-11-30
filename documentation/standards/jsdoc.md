# JSDoc

How functions and methods are documented in the code: a JSDoc comment that
says why each one exists and how to call it, so a reader doesn't have to
read its body to use it, and an editor can check the types.

**Code:** every JavaScript file in the repository.

## What a Comment Says

Functions and methods generally have a JSDoc comment (`/** ... */`) that
documents:

- **Why it exists and what it does**, in prose, first. Say what a caller
  needs that the name doesn't: what it waits for, what it leaves alone,
  when to use something else instead.
- **Its arguments**, an `@param` for each, with its type and name, and what
  it is where the type and name don't say.
- **Its return value**, an `@returns` with its type, and what it is where
  the type doesn't say.

Use the canonical tags from the [JSDoc reference](https://jsdoc.app/):
`@param` and `@returns`, not their synonyms (`@arg`, `@argument`,
`@return`).

```javascript
/**
 * Open the form to edit `commentLocator`, on `postLocator`, and wait for it to
 * be ready to use. The form takes the comment's place in the thread.
 *
 * @param {Locator} postLocator The post, from postLib.getPostById().
 * @param {Locator} commentLocator The comment, from getCommentById().
 *
 * @returns {Promise<void>}
 */
const editComment = async function(postLocator, commentLocator) {
```

That includes helpers defined inside another function or a test file. It
doesn't include a function written inline as an argument (a callback to
`map()`, the body of an `it()`), whose purpose is plain where it's used.

Code written before this standard doesn't all follow it yet: bring a
function up to it when you change it.

## Types

Give each argument and return value the type it actually is.

- **JavaScript's**: `{string}`, `{number}`, `{boolean}`, `{Object}`,
  `{Function}`; arrays as `{string[]}`; either of two as `{string|null}`.
- **Our entities** by name: `{Post}`, `{PostComment}`, `{User}`.
- **A library's** by the class name it documents. Playwright's are the ones
  most passed around, in the end-to-end tests: `{Page}`, `{Locator}` and
  `{BrowserContext}` are different things, so a function that takes either
  a page or a locator says `{Page|Locator}`.
- **Async functions** return a `Promise` of what they resolve to:
  `{Promise<Post>}`, or `{Promise<void>}` if nothing.
- **An object argument** is `{Object}`, with an `@param` for each property
  that matters: `@param {string} about.commenter`.
- **An optional argument** goes in brackets, with its default after `=`
  where that's a simple value, `@param {number} [limit=20]`, and in its
  description where it isn't, `@param {string} [path]`.
