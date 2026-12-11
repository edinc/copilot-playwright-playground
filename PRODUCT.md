# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** developers who want to practice UI testing with GitHub Copilot, the Playwright MCP server and the Playwright agents, on their own or in a workshop. Many are new to Playwright. They work on a local clone in VS Code with GitHub Copilot in agent mode, on Windows, macOS or Linux.
- **In-app (fictional) users:** two roles behind the login. "Planning" registers roadworks. "Control center" approves or rejects them.

## Product Purpose

A realistic, safe practice app on which people create, run and repair Playwright UI tests with Copilot and the Playwright MCP server. Success: everyone leaves with green tests they understand and knows the agent workflow (explore, plan, generate, run, heal) well enough to use it on their own applications.

## Positioning

Motorway-domain workflows (filtering, a multi-section form, conflict checks, approvals by role) instead of a toy to-do app. Deterministic demo data and accessible semantic markup, so role-based locators work.

## Operating Context

- Self-paced or in a workshop. `TASKS.md` guides people through six levels with suggested times.
- Everyone works on a local clone. Nothing is pushed back.
- No real or sensitive data anywhere.
- Networks may route npm through a proxy or block browser downloads. Tests use Playwright's Chromium by default and can switch to an installed Chrome or Edge; the Playwright MCP server uses an installed Chrome by default.
- The default Playwright viewport is 1280 x 720, so every screen must work at that size.

## Capabilities and Constraints

- Concept: Roadworks Cockpit (roadworks planning and approval).
- US English UI and guide, addressing people as "you". Motorway numbers, place names and junction names stay German proper names; the README explains the junction abbreviations.
- No build step: a plain Node server plus HTML, CSS and JavaScript modules. Only dev dependencies, all pinned: `@playwright/test` and `@playwright/mcp`.
- Data: everyone on a local server shares one dataset, resettable from the UI. The test helper gives each test run its own dataset, so tests can run in parallel and two roles in one test share data.
- 3D elements built with CSS 3D and SVG, no WebGL: a perspective road section in the detail panel, a route view ribbon with "Section" and "Whole route", a live preview in the form's conflict check, and an isometric diorama on the sign-in page.
- Bonus tasks need deterministic rendering: a fixed demo date, no random data, motion that stops under reduced motion and in screenshot tests.

## Brand Commitments

- Unofficial, fictional app: motorway theme, but no operator name or logo anywhere in the UI, and no affiliation with any motorway operator.

## Evidence on Hand

- No real operator data, assets or screenshots. Every record is synthetic and labeled as demo data. Motorway numbers, place names and junction names are public geography.

## Product Principles

1. **Testability first:** every interactive element has an accessible role and name, and every state change is visible in the UI.
2. **Realistic, not complex:** workflows a motorway operator would recognize, small enough to understand in minutes.
3. **Deterministic:** the same data and rendering on every start; a reset brings everything back.
4. **Beginner-friendly:** the first success comes within minutes; depth comes in later levels.
5. **Honest demo:** synthetic data is labeled; no claims about any real operator.

## Accessibility & Inclusion

Semantic HTML and correct ARIA roles and names are a functional requirement, because tests use role-based locators and ARIA snapshots. WCAG 2.1 AA contrast and full keyboard operability.
