# Notes for GitHub Copilot

The Roadworks Cockpit is a practice app for UI testing with Playwright. All data is fictional.

## App

- Start it with `npm start`; the app then runs on http://localhost:3000, unless the user gives you another address. Node 20 or newer, no other dependencies. After a change to `server.js` the server restarts by itself, and the demo data is back to its starting state.
- In the app, today is always Dec 14, 2026 (`today` in `GET /api/meta`). Dates before it count as past, so use later dates in tests.
- Server: `server.js` (Node `http`, JSON API under `/api`). Demo data: `data/seed.json`.
- UI: `public/` with HTML, CSS and JavaScript modules, no build step. The entry point is `public/js/app.js`; the views are in `public/js/views/`.
- Accounts: `planning` / `planning` registers roadworks. `control` / `control` approves or rejects them.
- The UI is in US English and addresses the user as "you". Write new texts the same way. Motorway numbers, place names and junction names are German proper names; keep them as they are.

## Tests

- Playwright Test with TypeScript in `tests/`. Run them with `npx playwright test`. The tests start the app themselves.
- In tests, always sign in with `login(page, 'control')` or `login(page, 'planning')` from `tests/helpers.ts`. That gives every test its own dataset.
- Locators: first `getByRole` with a name, then `getByLabel`, then `getByText`. No CSS classes, no XPath.
- Wait only through assertions such as `await expect(locator).toBeVisible()`. No `waitForTimeout`.
- One test checks one behavior. Name tests in plain English so it's clear what they check.
- Check the steps in the browser with the Playwright MCP server before you write a test.
- If a test fails because of a bug in the app, don't change the test so that it accepts the bug. Describe the bug and mark the test with `test.fail()` and a comment.

## Please don't

- Install new npm packages.
- Add real data, names or logos.
