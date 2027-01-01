# Known Issues

Problems we know about and haven't fixed yet, features we might build, and
questions we haven't answered. Add one when you find a problem your change
doesn't fix, and move it to [`resolved/`](#resolved-issues) in the change that does.

[index.md](index.md) lists every open issue by type, and by severity or
priority, and says what each severity means. Add an issue's line to it when you
add the issue, move it when the issue's `severity` or `priority` changes, and
remove it when you resolve the issue.

Security issues don't go here, since this repository is public. They're tracked
in the infrastructure repository, which is private, while we decide how
critical they are and whether to patch them before we acknowledge them
publicly. If you find one, email
[contact@communities.social](mailto:contact@communities.social) rather than
opening an issue or a pull request.

Issues are stored as markdown files with YAML front matter, organized by type
and then by Entity (`Post`, `Notification`, etc): `<type>/<Entity>/<title>.md`.
Issues that don't belong to an entity are organized into `foundation` and then
by sub-system, eg `socket`, `events`, `jobs`, etc:
`<type>/foundation/<sub-system>/<title>.md`.

| Type | For | Ranked by |
| ---- | --- | --------- |
| `bug` | Something that goes wrong. | `severity` |
| `feature` | Something we could build or change. | `priority` |
| `question` | Something to decide. | `priority` |
| `task` | Upkeep a user wouldn't see, such as an upgrade. | `severity` |

The infrastructure repository's tracker has a `security` type as well.

The front matter should include, at a minimum:

- `status`: The current status of the issue, eg. `backlog`, `in progress`, `review`, `resolved`, etc
- `severity`, for a bug or a task: `critical`, `high`, `medium` or `low`, matching the issue's place in [index.md](index.md).
- `priority`, for a feature or a question, in place of `severity`. They're all `unprioritized` for now.
- `labels`: The labels attached to the issue. Usually `Entity` and `type`. But may include others.
- `code`: A list of the code files where the issue exists.
- `gh-issue`: Optional. The issue's GitHub issue number, if it has one, or several, separated by commas, if it covers more than one.

The markdown content should have a title and a body describing the issue and,
when appropriate, suggesting possible fixes.

Example:

```markdown
---
status: backlog
severity: low
labels: Contribution,bug
code:
  - packages/backend/services/ContributionService.js
  - packages/backend/daos/StripeCustomerDAO.js
---

## Stored Contribution Amounts Go Stale

`stripe_customers.amount` keeps each linked Stripe Customer's monthly
contribution, so contributions can be totaled from the database. It's only
refreshed when we read or change the Customer's subscriptions: when its user
opens the Contribution page, cancels or changes a contribution there, or
deletes their account. Anything that happens on Stripe's side isn't seen
until then:

- a contribution changed or cancelled through Stripe's portal login, or in
  the Stripe Dashboard,
- a subscription Stripe cancels after its payments keep failing,
- a new contribution made with an email we haven't linked yet.

So totals from the database can be off until those users next visit the
page, and contributors who never come back stay as they were.

Possible fixes:

- Handle Stripe's `customer.subscription.created`, `.updated` and
  `.deleted` webhooks, and refresh the Customer's amount (and link new
  Customers by email) when they arrive.
- Refresh every linked Customer on a schedule, with a worker job.
```

## Resolved Issues

Issues we've fixed are kept in `resolved/`, at the same path they had here:
`resolved/<type>/<Entity>/<title>.md`. In the change that fixes one:

- Move its file there, and set its `status` to `resolved`.
- Add a **Resolution** section to the end of it: briefly, how it was fixed, and
  the GitHub issue it was fixed under (`communities#671`).
- Remove its line from the index, which only lists open issues.
- Update anything that still points to its old path, such as another issue.
