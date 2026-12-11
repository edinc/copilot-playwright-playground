---
name: write-test
description: Writes a Playwright test for a described behavior, checks the steps in the browser first and runs the test. Only when invoked explicitly with /write-test.
argument-hint: "[behavior], e.g. The control center rejects RW-26-0420 with a reason"
disable-model-invocation: true
---
Write a Playwright test for the behavior in the request.

1. First check the steps in the browser with the Playwright MCP server.
2. Write the test in a new file under `tests/`. Choose a short English file name that describes the behavior. Follow `.github/copilot-instructions.md` and use `login()` from `tests/helpers.ts`.
3. Run only this test and show me the result.
4. If it's red, first explain whether the test or the app is wrong. Only then change anything.
