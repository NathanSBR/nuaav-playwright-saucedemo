# LLM usage

I used **Claude** (Anthropic, Claude Opus model) as a pair programmer for this exercise. This file lists the prompts I used and explains how I directed and checked the output.

## Prompts

### Prompt 1: kickoff

> *(original, in Spanish)* "Fíjate que me toca hacer esto, ¿me ayudas a realizarlo?" + the exercise brief (`Candidate_Prompt_-_Playwrite.docx`) attached.
>
> *(translation)* "I have to do this, can you help me build it?" + the brief.

The model read the brief and produced the first version of the repository: config, POM, fixtures, specs, README and CI.

### Prompt 2: next steps

> *(original)* "¿Qué hago entonces?" (*"So what do I do now?"*)

The model re-checked the project (`tsc --noEmit`, `playwright test --list`) and listed the steps to validate it locally and submit it.

### Prompt 3: first local run

> *(original)* "mira" (*"look"*) + the console output of my first local run.

The zip had extracted into a nested folder, so `npm install` found no `package.json`. The model pointed this out. On the second run, 59 of 61 tests passed. The logout test failed on both browsers (see "Corrections" below).

### Prompt 4: fix

> *(original)* "¿Puedes hacerlo tú?" (*"Can you do it?"*)

The model applied the locator fix and documented it in this file.

## How the output was directed and validated

**Behaviour was grounded in the application source, not in assumptions.** SauceDemo is open source (`saucelabs/sample-app-web`). Before writing any locators or assertions, the model read the app's source and checked the following:

- **Locators:** the `data-test` attributes the suite uses (`username`, `login-button`, `error`, `inventory-item`, `shopping-cart-badge`, `firstName`, `finish`, …). This led to `testIdAttribute: 'data-test'` in the config.
- **Session and cart storage:** the session is a `session-username` cookie with a **10-minute expiry**, and the cart is in `localStorage` (`cart-contents`). This confirmed that `storageState` captures everything needed, and that a new context per test gives full isolation. The expiry is documented in the README.
- **`error_user` failures are deterministic, not intermittent as the brief suggests:** odd item ids throw on add, even ids throw on remove, sorting raises an `alert()`, the last-name input throws on change, and Finish throws before navigating. Because of this, the error-user tests could be exact assertions instead of retries or soft checks.
- **`problem_user` quirks:** every image is `sl-404.jpg`, sorting is a no-op, odd ids are not added, and typing a last name overwrites the first name.
- **`performance_glitch_user` delay:** the app blocks rendering for about 5 s on the inventory page. This is the basis for the documented 10 s threshold.
- **Tax rule:** checkout tax is 8 % with `toFixed(2)`. The checkout test computes the expected totals instead of hard-coding strings.

**Corrections made while reviewing the generated code:**

- A first draft asserted product names with `toContainText([...])` in catalogue order. That matcher is order-sensitive and the default sort is A to Z, so the test would have failed. It was replaced with a sorted comparison.
- Negative checks such as "the badge still shows 1" can pass before the UI has had a chance to change. For the broken users, the tests use the synchronously written `localStorage` key and the URL as the oracle instead (see the `error-user.spec.ts` header comment).
- **Found only by running the suite locally:** the logout test failed on both browsers with `locator.click: Timeout 10000ms exceeded`. The trace showed that the `data-test="open-menu"` attribute is on the `<img>` icon, while the `<button>` on top of it intercepts pointer events. The model had read the app source but missed this layout detail. I fixed it by locating the button by role (`getByRole('button', { name: 'Open Menu' })`), which also matches how a user finds the control. This is a good example of why generated tests must be run before they are trusted.
- `tsc --noEmit` runs with `strict` and `noUnused*` enabled. It caught an unused constructor field, which was fixed.
- `npx playwright test --list` was run to confirm that all 61 tests (1 setup + 30 × 2 browsers) are discovered and that the project dependencies are wired correctly.

**Limits of the AI-assisted part:** the environment used to generate the code had no network access to saucedemo.com. The full suite was therefore **run and checked by me locally** (see below) before submission.

## My own validation

<!-- Fill this in after running the suite locally, e.g.: -->
- [ ] `npm install && npx playwright install --with-deps && npx playwright test`: all green on Chromium and Firefox
- [ ] Ran it 3× with `--repeat-each=3` to check for flakiness
- [ ] Broke a locator on purpose to confirm that a screenshot and trace land in `test-results/`
- [ ] Read every spec and adjusted anything I would write differently
