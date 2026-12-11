# Tasks: UI testing with Copilot and Playwright

Six levels, from setup to fixing bugs. Work through them in order; each level has a suggested time, but take as long as you need. If you want more, the bonus tasks at the end are waiting.

Working in a group? Pair up: one person types, the other reads along and thinks ahead.

## Ground rules

- Let Copilot look first, then write. Through the Playwright MCP server, Copilot sees the real page.
- A red test is information. Always ask: is the test wrong, or the app?
- Read the code Copilot writes. You should be able to explain every line.
- Leave `tests/example.spec.ts` alone. You only change it in Level 5.

## Level 0 · Ready to go (5 minutes)

Goal: the app runs, the tests are green and Copilot sees the browser.

1. Follow the "Quick start" in the [README](README.md).
2. In a second terminal, run `npx playwright test`. Expected: 6 tests pass.
3. Start the MCP servers in VS Code as described in the README.
4. In Copilot Chat, in agent mode, type:

   ```text
   Open http://localhost:3000 in the Playwright browser and tell me what's on the page.
   ```

Done when a browser window opens and Copilot describes the sign-in page.

## Level 1 · Explore with Playwright MCP (10 minutes)

Goal: you understand the app and see how Copilot "reads" the page.

1. Let Copilot explore the app:

   ```text
   /explore control list of roadworks
   ```

   Without the skill, this works too:

   ```text
   Open http://localhost:3000 in the Playwright browser and sign in as control, password control. Explore the list of roadworks without changing any data. Name the most important controls with role and name, the way Playwright finds them with getByRole.
   ```

2. Take a look at RW-26-0415 yourself. The request is waiting for the control center and overlaps with other roadworks.
3. Ask Copilot:

   ```text
   Which controls are in the detail panel of RW-26-0415? Give me a Playwright locator for each.
   ```

Done when you know what Planning and the control center can do and what a locator with `getByRole` looks like.

Tip: Copilot works with a snapshot of the page: the accessibility tree with roles and names. That's exactly why tests with `getByRole` are so robust.

## Level 2 · Your first test (15 minutes)

Goal: a green test of your own that you understand.

1. Read `tests/example.spec.ts`. Look for `login()`, `getByRole` and `expect`.
2. Let Copilot write the test:

   ```text
   /write-test The control center rejects RW-26-0420 with the reason "Please coordinate the date with the police". Afterwards the details say "Rejected by K. Lehmann".
   ```

3. Run the test in UI mode: `npx playwright test --ui`. Click through the steps and look at the screenshots for each one.
4. Extend the test, on your own or with Copilot: rejecting without a reason must not work.

Done when your test is green and you can explain every line.

Tip: if a step doesn't work, tell Copilot what you expect and what happens. Copilot can check in the browser.

## Level 3 · Test plan and tests with the Playwright agents (15 minutes)

Goal: get to know the Playwright agents and cover a whole area.

1. In the chat, pick the `playwright-test-planner` agent and type:

   ```text
   Create a test plan for the "New roadworks" form. Use tests/seed-planning.spec.ts as the seed. Plan at most eight test cases, including invalid input. Save the plan as specs/new-roadworks.md.
   ```

2. Read the plan and remove what doesn't matter to you.
3. Pick the `playwright-test-generator` agent:

   ```text
   Generate the tests from specs/new-roadworks.md. Put them in tests/new-roadworks/. Sign in with login() from tests/helpers.ts.
   ```

4. Run them: `npx playwright test tests/new-roadworks`.

Done when the tests run. Red tests aren't a failure here. Remember them for Level 4.

Tip: compare the result with Level 2. What did the agent do better than you, and what worse?

## Level 4 · Bug hunt (20 minutes)

Goal: find bugs and capture them with tests.

There are eight bugs in the app. Find as many as you can. Here's where they hide:

| Area | Hint |
|---|---|
| Filter | Try different motorways. |
| Sorting | Click the column headers. Is the order right? |
| Search | Type everything in lowercase. |
| Counts | Does everything change that should change? |
| Form | km values with different numbers of digits. |
| Conflict check | The same stretch of road, but a different period. |
| Accessibility | Does every button have an understandable name? |
| Roles | Sign out and sign in with the other role without reloading the page. |

How to go about it:

1. Pick an area and reproduce the bug, on your own or with Copilot.
2. Capture it with a test. Describe what happens and what you expected:

   ```text
   /capture-bug When I <do this>, <this> happens. I expected <that>.
   ```

3. The test checks the correct behavior and is marked with `test.fail()`. That keeps the test suite green until someone fixes the bug.

Done when you've captured at least three bugs with tests.

Tip: not every bug shows up right away with the demo data. Think of edge cases such as upper and lower case, numbers with three digits, date ranges or a role switch.

## Level 5 · Fix (10 minutes)

Goal: experience when to fix the test and when to fix the app.

Part A: let an agent repair a test

1. Imagine the team renamed the "Approve" button to "Authorize". In `public/js/views/roadworks.js`, change the two button labels: `>Approve</button>` in the detail panel and `confirm: 'Approve'` in the dialog. Leave the dialog title as it is.
2. Run `npx playwright test tests/example.spec.ts`. One test turns red.
3. Pick the `playwright-test-healer` agent and type:

   ```text
   Fix the failing tests in tests/example.spec.ts.
   ```

4. Look at what the healer changed. Was that right? And what should it have done if the new name had been a mistake?
5. Undo both changes afterwards: `git checkout -- public/js/views/roadworks.js tests/example.spec.ts`.

Part B: fix the app

1. Pick a bug from Level 4 and let Copilot fix it:

   ```text
   Fix the bug that the test "<name of the test>" in tests/bugs.spec.ts describes. In the test, only remove test.fail(). Then run all tests.
   ```

2. Now the test is green, without `test.fail()`. If Copilot changed `server.js`, `npm start` restarts the server by itself.

Done when you can explain when the healer helps and when it hides a bug.

## Bonus

For when you want more. Pick what interests you.

### A · Mock the API

With `page.route` you replace the server's responses. That way you can test cases that are otherwise hard to set up.

```text
Write a test that uses page.route to replace the responses to /api/roadworks** with an error 500. Check that the app shows "The roadworks couldn't be loaded." Then let the real responses through again and check that "Try again" loads the list again.
```

More ideas: an empty list or a very slow response.

### B · ARIA snapshots

An ARIA snapshot captures the structure of an area, with roles and names.

```text
Write a test with toMatchAriaSnapshot for the detail panel of RW-26-0415. What do you notice in the snapshot?
```

### C · Screenshot comparison

```text
Write a test with toHaveScreenshot for the 3D road view in the detail panel of RW-26-0415.
```

On the first run, Playwright creates the reference image. That first run is red, and that's expected. Then change the asphalt color (`--asphalt`) in `public/styles.css` and run the test again. The report (`npx playwright show-report`) shows the difference.

### D · Two roles in one test

```text
Write a test with two browser contexts: Planning registers new roadworks on the A 9. Then the control center approves them. Use login() from tests/helpers.ts for both roles.
```

`login()` makes sure that both roles see the same data within one test.

## Cheat sheet

### Commands

| Command | What for |
|---|---|
| `npx playwright test tests/file.spec.ts` | Only one file |
| `npx playwright test -g "approves"` | Only tests whose name matches |
| `npx playwright test --ui` | UI mode with time travel through the steps |
| `npx playwright test --debug` | Step by step in the Inspector |
| `npx playwright codegen http://localhost:3000` | Record clicks and write them down as code. Add `--channel=chrome` or `--channel=msedge` to use an installed browser |
| `npx playwright show-report` | Report with traces of the failed tests |

### Locators

| What | Locator |
|---|---|
| Button | `page.getByRole('button', { name: 'Approve', exact: true })` |
| Link | `page.getByRole('link', { name: 'RW-26-0415' })` |
| Text field | `page.getByLabel('From km')` |
| Select | `page.getByLabel('Motorway', { exact: true }).selectOption('A 10')` |
| Dialog | `page.getByRole('dialog', { name: 'Approve RW-26-0415?' })` |
| Detail panel | `page.getByRole('complementary', { name: 'Details for RW-26-0415' })` |
| Toast | `page.getByRole('status')` |
| Table rows | `tableRows(page)` from `tests/helpers.ts` |

Names match part of the text and ignore case: `{ name: 'Approve' }` also finds the "Approved 2" filter, and `{ name: 'Reject' }` also finds "Rejected 1". Add `exact: true`, or look inside a region such as the detail panel or the dialog.

### Assertions

| Assertion | Checks |
|---|---|
| `await expect(locator).toBeVisible()` | visible |
| `await expect(locator).toHaveText('…')` | exact text |
| `await expect(locator).toContainText('…')` | contains text |
| `await expect(locator).toHaveCount(4)` | number of elements |
| `await expect(page).toHaveURL(/roadworks/)` | address |
| `await expect(locator).toHaveAttribute('aria-current', 'true')` | selected row |

Playwright waits automatically until every `expect` check is true. You never need `waitForTimeout`.

### Good prompts

- Tell Copilot which role to work with.
- Let Copilot look in the browser first, then write.
- One behavior per test, in small steps.
- If a test is red, ask why before you change anything.
