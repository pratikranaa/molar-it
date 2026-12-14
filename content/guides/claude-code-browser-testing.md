---
title: Browser testing in Claude Code: Chrome, Playwright MCP or a verifier
slug: claude-code-browser-testing
description: Four ways to let Claude Code open your app in a browser, what each one needs, and which to use for looking at a page, writing Playwright tests or checking a change.
date: 2026-12-14
category: Agents
cta_title: Let Claude Code check its own changes.
cta_body: Install the Molar CLI and run molar init. Claude Code gets a molar verify command that opens your app in a real browser and returns pass or fail with a recording.
cta_href: https://docs.molar.it/docs/getting-started/install/
cta_label: Install the CLI
answer: Claude Code can drive a browser four ways. Claude in Chrome (`claude --chrome`) uses your own Chrome and its logins. Playwright MCP (`claude mcp add playwright npx @playwright/mcp@latest`) gives it a separate browser it controls through accessibility snapshots. Playwright Test Agents (`npx playwright init-agents --loop=claude`) plan, write and repair Playwright test files. A verifier such as `molar verify` runs a check and returns pass or fail with evidence.
---

## Which browser option should you use?

It depends on what you want back.

| You want Claude Code to | Use | What you get |
| --- | --- | --- |
| Look at a page in the browser you are already signed in to | Claude in Chrome | Claude works in your own Chrome window, with your logins |
| Click through your app in a separate browser | Playwright MCP | A browser Claude controls through accessibility snapshots |
| Write Playwright test files for your repo | Playwright Test Agents | `.spec.ts` files, plus an agent that repairs failing ones |
| Prove a change works before it says it is done | A verifier, such as Molar | Pass or fail, a reason, and a recording |

The first two give Claude eyes and hands. Claude still decides for itself whether what it sees is correct. The last two leave something you can run again.

## How do you use Claude in Chrome?

Start Claude Code with `claude --chrome`, or run `/chrome` in a session that is already open. Claude then works in a visible Chrome window through the Claude in Chrome extension, with the cookies and logins you already have there.

What it needs:

- Google Chrome or another supported Chromium browser, with the extension at version 1.0.36 or later.
- A paid Claude plan. It doesn't work when Claude Code runs on an API key, Amazon Bedrock, Google Vertex AI or Microsoft Foundry.
- A desktop session. It isn't available in WSL.

Use it when the page needs your real login, or when you want to watch and step in. Because it shares your browser profile, it is not a clean starting state, and it can act on any site you are signed in to. Keep it away from production admin pages unless that is the point.

## How do you add Playwright MCP to Claude Code?

```bash
claude mcp add playwright npx @playwright/mcp@latest
```

The server opens its own browser and describes the page to Claude as an accessibility snapshot: the roles, names and text of the elements, not a screenshot. That is cheaper for the model to read and lets it target elements by name.

It runs with a visible window by default. Add `--headless` to hide it, and `--isolated` to start every session with an empty profile instead of the persistent profile it otherwise keeps. Isolated sessions are the better default for tests, because one run's cookies can't change the next.

For a coding agent that already has a shell, the Playwright MCP README points to the Playwright CLI with skills as the more token-efficient choice. The MCP server suits clients that only work through tools.

## Can Claude Code write Playwright tests for you?

Yes. Playwright ships three test agents, a planner, a generator and a healer, and sets them up for Claude Code with one command:

```bash
npx playwright init-agents --loop=claude
```

The planner explores the app and writes a test plan in Markdown. The generator turns the plan into Playwright test files and checks its selectors against the live page. The healer runs a failing test, works out why it failed and proposes a fix.

The output is ordinary Playwright code in your repo, so it runs in CI like any test you wrote by hand. Review what the healer changes: a healer that edits the assertion until the test passes has hidden the bug, not fixed it.

## How does Claude Code check its own change?

Looking at the page is not the same as checking it. An agent that changed a button and then sees a button will usually say the change works. A verifier is given the claim in plain words and returns a verdict the agent can't argue with.

With Molar, after `npm install -g @molar/cli`, `molar login` and `molar init`, Claude Code can run:

```bash
molar verify "Adding two items to the cart makes the cart badge show 2" \
  --url http://localhost:3000 --json
```

Molar opens the page in a real browser, tries the flow and returns `ok`, a one-line reason, the checks it ran and a link to the recording. The exit code is `0` when the claim is verified and `1` when it isn't, so a rule in `CLAUDE.md` can tell Claude to keep fixing until it gets `0`. The [step-by-step setup](/blog/let-your-coding-agent-verify-its-own-ui-changes) covers the MCP route, localhost access and how to write claims.

## Can you combine them?

Yes, and most teams end up with two:

- **While building:** Claude in Chrome or Playwright MCP, so Claude can see what it is doing.
- **Before saying it is done:** a verifier, so the answer to "does it work" comes from a check rather than from the agent.
- **For the long term:** Playwright test files, written by hand or by the test agents, that run in CI on every pull request. See [running Playwright on GitHub Actions](/blog/github-actions-playwright-ci) and [making the check required](/blog/required-status-checks-merge-gate).

## Frequently asked questions

### What is the difference between Claude in Chrome and Playwright MCP?

Claude in Chrome uses your own Chrome window and logins through an extension, and needs a paid Claude plan. Playwright MCP starts a separate browser that Claude controls through accessibility snapshots, and works with any Claude Code setup.

### Can Claude Code test a site that needs a login?

Claude in Chrome can use the sessions already in your browser. Playwright MCP keeps a persistent profile unless you pass `--isolated`, so you can sign in once in its window. For repeatable tests, use a dedicated test account rather than your own.

### Does Playwright MCP work with Cursor and Codex too?

Yes. It is a standard MCP server, so any client that supports MCP can add it. Only the install command differs.
