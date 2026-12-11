---
name: capture-bug
description: Reproduces a suspected bug in the Roadworks Cockpit and captures it with a test that is marked with test.fail(). Only when invoked explicitly with /capture-bug.
argument-hint: "[What happens and what you expected]"
disable-model-invocation: true
---
Capture the suspected bug from the request with a test.

1. Reproduce it with the Playwright MCP server. Describe what you expect and what actually happens.
2. In `tests/bugs.spec.ts`, write a test that checks the correct behavior. Mark it with `test.fail()` and a comment that describes the bug.
3. Run the test. It must pass as "expected to fail".
4. Don't change anything in the app.
