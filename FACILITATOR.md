# Facilitator guide

Spoilers ahead: this guide and `tests/solutions.spec.ts` give away every bug in the app. The `solutions` branch adds both files and is public like the rest of the repository. Don't merge it into `main`.

- Participants work through `TASKS.md`, on their own or in pairs.
- Solutions: `npx playwright test solutions`. B1 to B8 fail until the bug is fixed. X (two roles in one test) passes already.

## Dry run (15 min, before the session)

1. Clone the repository and stay on the branch participants use, not `solutions`. Run `npm install`, `npx playwright install chromium` and `npm start`. Open http://localhost:3000 and sign in as `control` / `control`.
2. Second terminal: `npx playwright test`. Expect 6 passed.
3. VS Code: open the folder, open `.vscode/mcp.json`, start `playwright` and `playwright-test`.
4. Copilot Chat, agent mode: `Open http://localhost:3000 in the Playwright browser.` A Chrome window opens.
5. Try `/explore control list of roadworks`. Then pick the agent `playwright-test-planner` and ask for a test plan for rejecting a request. If your VS Code offers more than one way to run agents, note which one runs the custom agents, so you can tell people.

Before the session, check that everyone has GitHub Copilot and, on Copilot Business or Enterprise, that the organization's policy allows MCP servers. Without it, the Playwright MCP tools don't show up. Ask people to run `npm install` and `npx playwright install chromium` beforehand. Where browser downloads are blocked, they use an installed browser with `PW_CHANNEL`, see the README.

## Suggested timing

| Minute | What |
|---|---|
| 0 | Live demo |
| 10 | Level 0 and 1. Fix setup problems first. |
| 25 | Level 2: first own test |
| 40 | Level 3: planner and generator agents |
| 55 | Level 4: bug hunt. Collect the finds on a shared board. |
| 70 | Level 5 together: was it the test or the app? |

The suggested times in `TASKS.md` don't include the demo, so Level 4 and 5 get shorter. Pairs help where a setup won't cooperate.

## Live demo (10 min)

1. Sign in as `control`. Open RW-26-0415. Show the 3D road, the conflict with RW-26-0412 and the route view.
2. Agent mode:

   ```text
   Open http://localhost:3000 in the Playwright browser and sign in as control, password control. Open RW-26-0415 and list all buttons in the detail panel with role and name.
   ```

3. First test:

   ```text
   /write-test The control center approves RW-26-0420. Afterwards the details say "Approved by K. Lehmann".
   ```

   Run it with `npx playwright test --ui` and click through the steps.
4. Bug teaser: sign out, then sign in as `planning` without reloading. The header still says K. Lehmann, Control center. "That's exactly the kind of thing we'll hunt for." Press F5.
5. Optional healer teaser: rename the "Approve" button to "Authorize" in `public/js/views/roadworks.js` (`>Approve</button>` in the detail panel and `confirm: 'Approve'` in the dialog), run `tests/example.spec.ts` and let `playwright-test-healer` fix it. Ask: test or app? Revert afterwards.

If the MCP server won't start: `npx playwright codegen http://localhost:3000` records clicks as code.

## The eight bugs

| # | Symptom | Where | Fix |
|---|---|---|---|
| B1 | Filter "A 1" also shows A 10, A 11, A 12, A 13, A 100 and A 113 | `server.js`, GET `/api/roadworks`: `rw.motorway.startsWith(number)` | `rw.motorway === number` |
| B2 | Sort by "Period": RW-26-0402 (Dec 1) comes first, Dec 7 and Dec 8 come after Dec 18, Jan 12 before Jan 5, and the November roadworks come last | `roadworks.js`, `SORT.period` compares the "Dec 15–Dec 17" text | Compare `start`, then `end` |
| B3 | Search "bridge" finds nothing, "Bridge" finds 4 | `server.js`, GET `/api/roadworks`: `f.includes(search)` | `toLowerCase()` on both sides |
| B4 | After approving RW-26-0415, "In review" and the rail badge stay at 4 | `store.js` caches `stats()`, and the view draws the counts only once | Let `stats()` reload. In `refresh()` in `roadworks.js`, reload and write the numbers into the status filter and `#nav-review`. In `send()` in `new-roadworks.js`, reload before navigating |
| B5 | Form km 98.3 → 101.0 shows "The section must end after it starts." 120.0 → 98.0 is accepted and saved | `new-roadworks.js`, `validate()` compares text. `validate()` in `server.js` has no order check | `parseKm(to) <= parseKm(from)`, plus the same check in `validate()` in `server.js` |
| B6 | Form A 10, towards AK Schönefeld, km 116.0–119.5, Dec 20–22: 2 overlaps with impossible periods such as Dec 20–Dec 19, 2026. RW-26-0422 (January) conflicts with RW-26-0377, which ends Dec 23 | `server.js`, `conflicts()` checks only kilometers | Also require `o.start <= rw.end && o.end >= rw.start`, but only when both dates are set: the form checks before dates are entered |
| B7 | Detail close button "✕" has no name. `getByRole('button', { name: /close/i })` fails | `roadworks.js`, `drawDetail()` | `aria-label="Close details"` |
| B8 | Sign out and sign in with another role without reloading: the header shows the old user. Planning sees "Approve" and gets "Only the control center can approve or reject roadworks." | `store.js`: `logout()` keeps `current`, `login()` only sets it when empty | `current = null` in `logout()`, always `current = user` in `login()` |

Every fix is tested: with all eight applied, all 15 tests pass.

Easy: B1, B3, B7. Medium: B2, B5. Harder: B4, B6, B8.

Good moments to pause:
- B5 and B6 often show up in the tests the generator writes in Level 3. Red test: is it the test or the app?
- B7 fits the ARIA snapshot bonus.
- B8 shows why tests start from a clean state. `login()` always loads the page fresh, so the example tests never hit it.

## When people get stuck

- The first run of a screenshot test is red. Playwright writes the baseline. Run it again.
- Tests that sign in through the form instead of `login()` use the shared demo data. They can affect each other, even one after the other, and the participant's own browser. Use `login()` in every test; `--workers=1` only stops tests from running at the same time.
- The tests find no browser: `npx playwright install chromium`, or an installed browser with `PW_CHANNEL=chrome` or `PW_CHANNEL=msedge` (PowerShell: `$env:PW_CHANNEL="msedge"`).
- No browser opens for Copilot: the Playwright MCP server uses Google Chrome. Change `--browser chrome` to `--browser msedge` in `.vscode/mcp.json` and restart the server.
- Port 3000 taken: `PORT=3001` (PowerShell: `$env:PORT=3001`) for both `npm start` and the tests.
- Data messed up: "Reset demo data" in the rail, or restart the server.
- A fix in `server.js` doesn't show: `npm start` restarts on save. If they started the server another way, restart it.

## Wrap-up questions

- How long did Level 2 take compared with writing the test by hand?
- How many generated tests in Level 3 were usable as they were?
- Which bugs did you find, and how?
- What would you need for your own apps: login, test data, CI?
