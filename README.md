# SauceDemo — Playwright + TypeScript E2E suite

End-to-end test suite for [SauceDemo](https://www.saucedemo.com), built for the Nuaav *Playwright Automation Engineer* offline exercise. It covers login/auth, the product catalogue, cart, checkout and logout, plus the special accounts (`locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`). It runs on Chromium and Firefox.

## 1. Prerequisites

| Tool | Version |
|---|---|
| Node.js | 20 LTS or newer (22 recommended; see `.nvmrc`) |
| npm | comes with Node |
| Playwright browsers | `npx playwright install --with-deps` |

```bash
git clone <this-repo-url>
cd nuaav-playwright-saucedemo
npm install
npx playwright install --with-deps   # Chromium + Firefox (+ OS dependencies on Linux)
```

Nothing else is needed: no `.env` file, no Docker and no local server. The SauceDemo credentials are the public demo credentials. To override the password, set `SAUCE_PASSWORD`.

## 2. Run all tests

```bash
npx playwright test        # or: npm test
```

Expected output (the list reporter prints one line per test; timings vary):

```
Running 61 tests using N workers
  ✓  [setup] › tests/auth.setup.ts › authenticate as standard_user
  ✓  [chromium] › tests/auth.spec.ts › Login › standard_user can log in and lands on the product list
  ✓  [firefox] › tests/cart.spec.ts › Cart › adding items updates the badge and toggles the button
  ...
  61 passed (≈1m)
```

That is 1 setup test plus 30 tests per browser project. The `setup` project always runs first, because both browser projects depend on it.

## 3. Run a specific file, test or browser

```bash
npx playwright test tests/checkout.spec.ts                 # one file
npx playwright test -g "completes an order end-to-end"     # by test title (grep)
npx playwright test tests/cart.spec.ts:14                  # by file:line
npx playwright test --project=chromium                     # one browser (npm run test:chromium)
npx playwright test --project=chromium --headed            # watch it run
npx playwright test --ui                                   # interactive UI mode
```

## 4. View the HTML report

```bash
npx playwright show-report      # or: npm run report
```

The report is written to `playwright-report/`. Failure artifacts go to `test-results/`: a screenshot for every failed test (`screenshot: 'only-on-failure'`) and a trace (`trace: 'retain-on-failure'`). Open a trace with `npx playwright show-trace <path-to-trace.zip>`, or straight from the report. If a test causes uncaught JavaScript errors in the page, they are attached to that test in the report as `page-errors`.

## 5. Project structure

```
playwright.config.ts        # projects, timeouts, reporters, screenshots
src/
  components/HeaderComponent.ts   # title, cart badge, burger menu (shared by all pages)
  pages/                          # one Page Object per screen, all extend BasePage
  fixtures/test.ts                # test.extend<>: page objects, loginAs(), pageErrors
  data/                           # users, products (ids/prices), customer factory
tests/
  auth.setup.ts                   # single login -> .auth/standard_user.json (storageState)
  auth.spec.ts | inventory.spec.ts | cart.spec.ts | checkout.spec.ts
  problem-user.spec.ts | error-user.spec.ts | performance-glitch-user.spec.ts
.github/workflows/playwright.yml  # CI: typecheck + both browsers, uploads the report
llm-prompts.md                    # prompts used with LLMs and how output was validated
```

## 6. Design decisions

**POM.** Each screen has a Page Object that exposes locators and intent-level actions (`addToCart`, `submit`, `getTotals`). Assertions live in the specs. The only exceptions are small `expect…` helpers for repeated checks, such as error banners and the cart badge. The header is a separate component that every page composes, since it appears everywhere. Locators prefer SauceDemo's `data-test` attributes (`testIdAttribute: 'data-test'`) and roles. CSS classes are avoided because they are styling, not a contract.

**Fixtures and isolation.** A custom `test.extend<>()` fixture injects the page objects and a `loginAs(user)` helper. An automatic `pageErrors` fixture records JavaScript exceptions. A `setup` project logs in once as `standard_user` and saves `storageState`, which every worker restores into a fresh browser context. All SauceDemo state is client-side: the session lives in a cookie and the cart in `localStorage`. So a new context per test means full isolation with no clean-up code, and that is why `fullyParallel: true` is safe. Specs that test the login form or a special user opt out with `test.use({ storageState: NO_AUTH })`.

**Known-broken users.** The `problem_user` and `error_user` specs *characterise* the deliberate defects. They pass while the bugs behave as documented and fail if that behaviour changes. Where the UI alone could give false positives, the tests read the app's `cart-contents` localStorage key and the URL. Both are updated synchronously inside the app's click handlers, so a "nothing happened" assertion is reliable.

**Trade-offs (time-boxed).** I did not add visual regression tests for `problem_user`; the tests check image `src` values instead. There are no accessibility checks (axe), and the suite has no Allure report (the HTML reporter only). The session cookie expires after 10 minutes. That is fine because the setup project refreshes it on every run, but a single run that lasted longer than 10 minutes would need re-authentication.

### Timeouts

| Setting | Value | Why |
|---|---|---|
| `timeout` (per test) | 30 s | Playwright default, set explicitly. The slowest flow (glitch user, ~5 s) fits with headroom. |
| `expect.timeout` | 5 s | Default. SauceDemo is a static SPA, so anything slower is a real problem. The glitch-user test raises it locally, with the reasoning documented in that file. |
| `actionTimeout` | 10 s | **Non-default** (default = unlimited). Without a bound, a stuck click burns the full 30 s and the report says "test timeout" instead of naming the locator that failed. |
| `navigationTimeout` | 15 s | **Non-default.** `page.goto` hits a public internet host, so this allows some network variance while still failing well before the test timeout. |
| `retries` | 1 on CI, 0 locally | Required by the brief. Locally a flaky test should be visible, not hidden. |

## 7. What I would do next

- Add `allure-playwright` as a second reporter, to keep history across CI runs.
- Add `@axe-core/playwright` accessibility checks on the main pages.
- Add visual snapshots (`toHaveScreenshot`) for `problem_user` and `visual_user`.
- Add ESLint with `eslint-plugin-playwright` (for example, `no-wait-for-timeout` and `no-force-option`) as a CI gate.
- Tag tests (`@smoke`, `@regression`) so a fast smoke subset can run on every PR.

## Onboarding a Junior Engineer

I would start with a 45-minute pairing session rather than a document dump. We would run the suite together, open the HTML report and step through one failing trace. Seeing a red test explained by a screenshot and a trace teaches more than any README. Then I would walk them down the stack: `playwright.config.ts` (projects, `setup`, timeouts), `src/fixtures/test.ts` (where page objects come from), one Page Object, and finally `checkout.spec.ts`, which uses all of them.

Their first task would be small and real. For example, they could add a test for the "Reset App State" menu item, using the existing `HeaderComponent`. Their first PR would be reviewed in a call so the conventions are explained, not just enforced. I would add three short documents: a `CONTRIBUTING.md` (naming, where assertions go, `data-test` locators first, no `waitForTimeout`, how to tag tests), a "how to debug a failure" page (traces, `--ui`, `--debug`, reading `page-errors` attachments), and a PR checklist template. Lint rules from `eslint-plugin-playwright` would catch most of those mistakes before review.

To prevent test data pollution in a shared public environment like SauceDemo, the main rule is that **no test may depend on state it did not create.** Here that is cheap. SauceDemo keeps the session and cart in the browser, so each test runs in a fresh context restored from a read-only `storageState` file, and nothing leaks between tests or workers. The junior should also understand why the logout test is safe: it only clears the cookie in its own context, not the saved file. For applications that do have a shared backend, I would teach the same principles: generate unique data per test (see `buildCustomer()`), create data through APIs in fixtures, and clean it up in fixture teardown so it runs even when a test fails. Tests should never assert on global counts or lists that other people can change. Accounts that change shared state should be separate from read-only accounts.
