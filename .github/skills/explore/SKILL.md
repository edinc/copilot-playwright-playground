---
name: explore
description: Explores the Roadworks Cockpit with the Playwright MCP server and describes the controls by role and name. Only when invoked explicitly with /explore.
argument-hint: "[role] [area], e.g. control detail panel of RW-26-0415"
disable-model-invocation: true
---
Explore the Roadworks Cockpit with the Playwright MCP server.

1. Open the app in the Playwright browser: the address from the request, otherwise http://localhost:3000. If the app isn't running, start it first with `npm start`.
2. Sign in with the role from the request. If there is none, use `control`. The password is the same as the username.
3. Explore the area from the request. If there is none, use the list of roadworks. Don't change any data.

Then answer in at most eight bullet points:
- what you can do there,
- which controls there are, with role and name, the way Playwright finds them with getByRole,
- anything that stands out or seems odd.
