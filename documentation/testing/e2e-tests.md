# End-to-End Tests

The end-to-end tests drive the web application in a real browser with
[Playwright](https://playwright.dev/), logged in as users they create the
same way the integration tests do. They automate the manual test cases that
need the UI. They run on Node's own test runner, against your local stack or
staging, never production. To write one, see
[Writing End-to-End Tests](writing-e2e-tests.md).

**Code:** `web-application/test/e2e/`, `web-application/test/lib/`

## Running Them

The first time, install Playwright's Chromium, from `web-application`:

```
npx playwright install chromium
```

(On Linux, `npx playwright install --with-deps chromium` also installs the
system libraries it needs.) Install it again whenever the `playwright`
version in `package.json` changes; the run tells you if it's missing.

Then, with the local stack running, including the worker (which processes
images and videos and sends notifications), from the repository root:

```
npm run test:e2e:smoke-test    # the Smoke Test
npm run test:e2e               # a Full Regression, every test
```

To run one file, or some tests in it, from `web-application`:

```
npm run test:e2e:single -- test/e2e/suites/Post/create.spec.js
npm run test:e2e:single -- --test-name-pattern="drafts" test/e2e/suites/Post/create.spec.js
npm run test:e2e:single -- --experimental-test-tag-filter=smoke-test test/e2e/suites/Post/create.spec.js
```

Each spec file creates the users it needs and deletes them at the end; see
[The Shared Test Library](test-library.md). If you run the web application
without Docker, Node has to trust its certificate:
`NODE_EXTRA_CA_CERTS=$PWD/web-application/security/cert.pem npm run test:e2e`.
The browser accepts it on its own, for a server on your machine only.

### In Parallel

The spec files run at the same time as each other, half as many at once as
the machine can run in parallel (`test/e2e/concurrency.js`), since each has a
browser of its own and shares the machine with the local stack. The tests in
a file run one after another. Each file running takes up to about 1 GB of
memory. If your machine struggles (tests time out that pass alone), run fewer
at once with `E2E_CONCURRENCY`; `E2E_CONCURRENCY=1` runs the files one after
another.

### Preflight Checks

Before it starts, a run checks that the server can do what the tests need,
and stops, saying what to fix, if it can't:

- **The WebSocket host ends in `/socket`.** The post form learns that an
  attached image or video has been processed over the WebSocket, which the
  server only takes at `/socket`: `COMMUNITIES_WS_HOST=wss://localhost:3000/socket`
  in your `.env`. A `.env` copied from an older example needs `/socket`
  added, and the web application restarted.
- **It will create users for the tests**, which takes its test secret. See
  [the test endpoints](test-library.md#the-test-endpoints).
- **Video uploads are enabled.** The post form only offers "Add Video" with
  the `video-uploads` feature on, which it is in a new local database.

### Staging

```
COMMUNITIES_TEST_SECRET="$(aws ssm get-parameter --region us-east-1 --name /staging/test/secret \
  --with-decryption --query Parameter.Value --output text)" \
  npm run test:e2e:staging    # https://staging.communities.social
```

or `npm run test:e2e:smoke-test:staging` for the Smoke Test. The tests post
as their own users on staging, and delete them, and what they posted, when
they're done.

### Options

Set these in the environment:

| Variable | |
| -------- | - |
| `BASE_URL` | The site to test. The npm scripts set it. |
| `API_ROOT` | Where the tests create their users and set up their data. Leave it unset: it follows `BASE_URL`, and must be the same server. |
| `E2E_CONCURRENCY` | How many spec files to run at once: half of what the machine can run in parallel, unless you say otherwise. |
| `E2E_HEADED=true` | Show the browser instead of running headless. The files run one after another, since headed browsers share your desktop's focus and clipboard. |
| `E2E_SLOW_MO=500` | Pause this many milliseconds between browser actions, to follow along. |
| `E2E_BROWSER` | `chromium` (the default), `firefox` or `webkit`. Install the one you pick. So far the suite has only been run in Chromium. |
| `E2E_TIMEOUT` | Milliseconds to wait for the page before failing: 15000 locally, 30000 on staging. |
| `E2E_MEDIA_TIMEOUT` | Milliseconds to wait for an image or video to upload and process: 180000 locally, 300000 on staging. The test video takes about 40 seconds locally. |
| `E2E_TRACE=off` | Don't record traces. |

## When a Test Fails

A failed test leaves a screenshot of each page it had open, and a
[Playwright trace](https://playwright.dev/docs/trace-viewer) of each browser
window, in `test/e2e/results/<test name>/`. A trace replays the test step
by step, with the page, the console and the network at each one:

```
npx playwright show-trace test/e2e/results/<test name>/1-user1-trace.zip
```

Each run clears the last run's results; git ignores the folder.
