# Copilot Playwright Playground

A small practice app for UI testing with GitHub Copilot, the Playwright MCP server and the Playwright agents. Use it on your own or in a workshop: explore the app with Copilot, write and run tests, let the agents plan, generate and repair them, and hunt for the bugs hidden in the app.

The app is the **Roadworks Cockpit**: planning teams register roadworks on German motorways and a control center approves or rejects them. It comes with a 3D road view, a route view of the whole motorway and a live conflict check.

All data is fictional demo data, and the app isn't affiliated with any motorway operator.

![The list of roadworks with the route view and the detail panel of RW-26-0415](docs/overview.png)

## What you need

- Node.js 20 or newer. Check with `node --version`.
- Git and Visual Studio Code with GitHub Copilot. You'll use Copilot Chat in agent mode.
- A browser for the tests: Playwright's own Chromium (one download, see below) or an installed Google Chrome or Microsoft Edge.

## Quick start

Clone this repository and open a terminal in its folder.

macOS and Linux:

```bash
npm install
npx playwright install chromium
npm start
```

On Linux, `npx playwright install --with-deps chromium` also installs the system libraries the browser needs.

Windows (PowerShell):

```powershell
npm install
npx playwright install chromium
npm start
```

If PowerShell says that running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use `npm.cmd` and `npx.cmd` instead of `npm` and `npx`.

Open http://localhost:3000 and sign in:

| Username | Password | Role |
|---|---|---|
| `planning` | `planning` | Planning: registers roadworks |
| `control` | `control` | Control center: approves or rejects them |

Keep `npm start` running in its terminal and open a second terminal for everything else. `npm start` runs `node --watch server.js`, so the server restarts by itself whenever you save `server.js`.

The demo data is frozen in time: in the app, today is always Dec 14, 2026. Dates before it count as past, so pick later dates for new roadworks and in your tests.

Can't download Chromium, for example behind a proxy? Skip `npx playwright install chromium` and use a browser that's already installed, see [Browsers](#browsers).

## Running the tests

| Command | What happens |
|---|---|
| `npx playwright test` | All tests, without a visible browser |
| `npx playwright test --ui` | UI mode: start tests one by one and watch every step |
| `npx playwright test --headed` | Tests with a visible browser |
| `npx playwright show-report` | HTML report of the last run |

On a fresh clone, 6 tests pass. The tests start the app themselves if it isn't running yet. Every test gets its own dataset, so tests don't disturb each other, or you in the browser.

### Browsers

By default the tests use Playwright's own Chromium. To use a browser that's already installed, set `PW_CHANNEL` to `chrome` (Google Chrome) or `msedge` (Microsoft Edge):

| Shell | Command |
|---|---|
| macOS and Linux | `export PW_CHANNEL=chrome`, then `npx playwright test` |
| Windows (PowerShell) | `$env:PW_CHANNEL="msedge"`, then `npx playwright test` |

The variable stays set until you close the terminal, so every later test command uses that browser too.

## Copilot, the Playwright MCP server and the agents

1. Open the folder in VS Code, for example with `code .`, and install the recommended extensions, above all "Playwright Test for VS Code".
2. Open `.vscode/mcp.json` and start both servers with "Start" above the entries. VS Code asks once whether you trust them.
   - `playwright` is the Playwright MCP server. Copilot uses it to drive a browser.
   - `playwright-test` is the server the Playwright agents need.
3. Open Copilot Chat and switch to agent mode.
4. Quick check in the chat: `Open http://localhost:3000 in the Playwright browser.` A browser window opens.

The Playwright MCP server uses your installed Google Chrome (`--browser chrome` in `.vscode/mcp.json`). The pinned version also accepts `msedge` (Microsoft Edge, preinstalled on Windows), `firefox` and `webkit`. Firefox and WebKit need a download first, for example `npx playwright-mcp install-browser firefox`. After changing the browser, restart the server.

The `playwright-test` server and the agents use the browser from `playwright.config.ts`: Playwright's Chromium, or the browser in `PW_CHANNEL`. To set it for the server, add `"env": { "PW_CHANNEL": "msedge" }` to the `playwright-test` entry in `.vscode/mcp.json` and restart it.

### Agents, skills and instructions

- **Agents** in `.github/agents`: `playwright-test-planner` plans tests, `playwright-test-generator` writes them and `playwright-test-healer` repairs failing tests. Pick them in the agent menu of the chat.
- **Skills** in `.github/skills`. Call them in the chat with a slash:

  | Skill | What it does | Example |
  |---|---|---|
  | `/explore` | Explores a screen with the Playwright MCP server and lists its controls by role and name | `/explore control detail panel of RW-26-0415` |
  | `/write-test` | Checks the steps in the browser, writes a test and runs it | `/write-test The control center rejects RW-26-0420 with a reason` |
  | `/capture-bug` | Reproduces a suspected bug and captures it with a test marked `test.fail()` | `/capture-bug When I …, … happens. I expected …` |

- **Instructions** for Copilot in `.github/copilot-instructions.md`. Copilot reads them with every request.

## The tasks

Everything for the hands-on part is in [TASKS.md](TASKS.md): six levels from setup to bug hunt and repair, each with a suggested time, plus bonus tasks and a cheat sheet.

Running a workshop, or stuck after the bug hunt? The `solutions` branch adds a facilitator guide and solution tests. It gives away every bug, so finish Level 4 first.

## Glossary

Motorway numbers, places and junctions are real names, so the app keeps the German abbreviations in its section names, such as "AD Nuthetal – AS Ludwigsfelde-Ost":

| Term | Meaning |
|---|---|
| AS | Junction: an exit and entrance of the motorway |
| AD | Motorway triangle: one motorway ends at or branches off another |
| AK | Motorway interchange: two motorways cross |
| A 10, A 24, … | Motorway numbers |
| km 115.0 | Position along the motorway in kilometers |
| towards AK Schönefeld | Direction of travel, named after a destination |

## Troubleshooting

| Problem | What to do |
|---|---|
| `npm install` hangs or fails | Usually a proxy. Check `npm config get registry` and `npm config get proxy`. |
| Port 3000 is in use | Use another port, for example 3001, for both the app and the tests. macOS and Linux: `PORT=3001 npm start` and `PORT=3001 npx playwright test`. PowerShell: `$env:PORT=3001; npm start` and, in the second terminal, `$env:PORT=3001; npx playwright test`. Tell Copilot the new address, http://localhost:3001, add `"env": { "PORT": "3001" }` to the `playwright-test` entry in `.vscode/mcp.json` and restart that server. |
| The tests can't find a browser | Run `npx playwright install chromium`, or use an installed Chrome or Edge with `PW_CHANNEL`, see [Browsers](#browsers). Behind a proxy, set `HTTPS_PROXY` before `npx playwright install`. |
| No browser opens for Copilot | The Playwright MCP server uses Google Chrome. Without Chrome, change `--browser chrome` to `--browser msedge` in `.vscode/mcp.json` and restart the server. |
| No display: Codespaces, dev containers, Linux servers | Add `"--headless"` to the `args` of both servers in `.vscode/mcp.json` and restart them. The tests run headless anyway. For UI mode, run `npx playwright test --ui-port=0` and open the address it prints. |
| Copilot has no Playwright tools | Is agent mode selected? Is the `playwright` server running? "MCP: List Servers" in the Command Palette shows it. `npm install` must have run first. With Copilot Business or Enterprise, MCP servers must also be allowed by your organization's Copilot policy. |
| The skills don't show up in the chat | Older VS Code versions don't support skills. Copy the text from `.github/skills/<name>/SKILL.md` into the chat instead. |
| You want to start over with fresh data | Click "Reset demo data" on the left in the app, or restart the server. |
| Your change to `server.js` has no effect | `npm start` restarts the server whenever you save, and the demo data starts fresh. If you started it another way, for example with `node server.js`, stop it with Ctrl+C and start it again. |

## Project structure

```text
server.js            Server and JSON API under /api
data/seed.json       Demo data
public/              UI: HTML, CSS and JavaScript modules, no build step
tests/               Playwright tests and the login helper
specs/               Test plans from the Playwright agents
.github/             Copilot instructions, agents and skills
.vscode/mcp.json     Playwright MCP servers for VS Code
TASKS.md             Levels, bonus tasks and cheat sheet
PRODUCT.md           Product brief
DESIGN.md            Design system
```

The API in short: `POST /api/login`, `GET /api/roadworks`, `GET /api/roadworks/:id`, `POST /api/roadworks`, `POST /api/roadworks/:id/decision`, `POST /api/roadworks/:id/submit` and `GET /api/conflicts`. The details are in `server.js`.

## License

[MIT](LICENSE)
