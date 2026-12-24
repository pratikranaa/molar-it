---
title: Let Claude Code, Cursor or Codex check its UI changes in a browser
slug: let-your-coding-agent-verify-its-own-ui-changes
description: Give Claude Code or Cursor one command or MCP server that opens your running app and returns pass or fail, so it verifies a change before saying it is done.
date: 2026-12-11
category: Agents
cta_title: Give your coding agent a browser.
cta_body: Install the Molar CLI and run molar init. Your agent gets a molar verify command and an MCP server it can call after every change.
cta_href: https://docs.molar.it/docs/getting-started/install/
cta_label: Install the CLI
answer: A coding agent can prove a UI change works by running one browser check against your dev server and reading a structured result, instead of judging from its own diff. Install the Molar CLI, run `molar init`, and the agent has a `molar verify` command and an MCP server it can call after every change.
---

## Why the diff is not evidence

A coding agent that edits a component and runs the unit tests has checked that the code compiles and that the logic it knew about still holds. It has not looked at the page. Broken layouts, a button that no longer submits, a redirect that loops and a modal that never closes all pass a unit test and fail for a user.

The fix is a feedback loop with a real browser in it: the agent makes the change, opens the app, tries the flow and reads what happened. You can build that with a browser MCP server, a screenshot script or a verification tool. The steps below use Molar because it returns a verdict the agent can act on, but the loop is the same with any of them.

## Step 1: install and sign in

```bash
npm install -g @molar/cli      # Node 18 or newer
molar login                    # stores a personal access token from Settings, API Tokens
molar doctor --json            # confirms the login and that the API is reachable
```

An agent with no human at the keyboard can register itself with `molar agent:signup`. A person then confirms with a six-digit email code. See [agent self-serve signup](https://docs.molar.it/docs/getting-started/agent-signup).

## Step 2: give the agent its instructions

```bash
molar init --json
```

`molar init` writes `AGENTS.md` and `.cursorrules`, installs the Molar skill into `.claude/skills/molar/` and `.agents/skills/molar/`, and adds a `molar` entry to `.mcp.json` and `.cursor/mcp.json`. It skips files that already exist, so it is safe to run again.

In Claude Code you can install the same skill and MCP connection as a plugin instead:

```text
/plugin marketplace add pratikranaa/molar-cli
/plugin install molar@molar
```

Codex has an equivalent marketplace (`codex plugin marketplace add pratikranaa/molar-cli`, then `codex plugin add molar@molar`). The plugin does not install the CLI, so run the `npm install` step above as well.

Then add one rule to your `CLAUDE.md` or `AGENTS.md`. Plain wording works best:

```markdown
After you change anything a user can see, start the dev server and run
`molar verify "<one sentence about what the user should see>" --url http://localhost:3000 --json`.
Fix the app until it returns `"ok": true`. Do not change the sentence to make it pass.
```

## Step 3: run a check

```bash
molar verify "Adding two items to the cart makes the cart badge show 2" \
  --url http://localhost:3000 --json
```

The command opens the page in a real browser, works toward the claim and judges what the page shows. For a localhost address, a hosted run opens a tunnel to that host and port only while the command runs. A failure looks like this. This is real output, shortened, from `molar verify "The page shows a Checkout button" --url https://demo.playwright.dev/todomvc/ --json`, a public practice page with no checkout. Ids are replaced with `<id>`, and the `answer`, `artifacts` and a few other fields are left out.

```json
{
  "ok": false,
  "pass": false,
  "rationale": "The evidence shows “Checkout” as a TodoMVC item, not as a button; the agent also reports that no Checkout button is present.",
  "failure_taxonomy": "assertion_failed",
  "status": "failed",
  "checks": [{ "code": "", "ok": false }],
  "final_url": "https://demo.playwright.dev/todomvc/#/",
  "steps": 12,
  "outcome": {
    "label": "failed",
    "reason": "Not found on this site: Checkout button is shown. …",
    "headline": "The site didn't do this",
    "next": "Open the failed step, fix the app or edit the task, then run it again."
  },
  "run_url": "https://app.molar.it/runs/<id>",
  "error": {
    "code": "assertion_failed",
    "message": "The claim was not verified.",
    "hint": "Fix the app or the claim, then run `molar verify` again. Open run_url to see what the browser saw."
  }
}
```

The agent reads `ok`, then `rationale`, then the failing `checks`. The exit code says the same thing without parsing: `0` verified, `1` not verified, `3` the run learned nothing about your app (the site was down, or a limit stopped it), and `20` no credentials. Treat `3` as no verdict, never as a pass.

## Option: connect over MCP instead

If your agent works through tools rather than a shell, add the hosted MCP server. Each client authenticates with OAuth the first time it connects.

```bash
# Claude Code
claude mcp add --transport http molar https://api.molar.it/mcp

# Codex
codex mcp add molar --url 'https://api.molar.it/mcp'
```

For Cursor, save this as `.cursor/mcp.json`:

```json
{ "mcpServers": { "molar": { "url": "https://api.molar.it/mcp" } } }
```

The server lists five tools by default: `molar_verify`, `molar_run_task`, `molar_get_task`, `molar_tools` and `molar_call`. The hosted endpoint cannot reach your laptop. To check a localhost app over MCP, run the local server instead with `molar mcp:serve --cloud-access`, which opens the tunnel for you. The [MCP setup page](https://docs.molar.it/docs/platform/mcp) lists 25 clients.

## Write claims an agent can check

A claim is one sentence about what a user can see or do.

- One outcome per claim. "Signing in shows the dashboard" is one claim. "Sign in, create a project and invite a teammate" is three.
- Use words that are on the page: "the page says Welcome back, Dana", not "the session cookie is set".
- Put the starting state in the claim, or use a saved login. Never put a password in it.
- Expect "unverified" for anything the page cannot show, such as a database row.

A claim that is too broad passes too easily. Make it specific enough that the bug you just fixed would have failed it.

## If you only need the agent to look at a page

A browser MCP server such as [Playwright MCP](https://github.com/microsoft/playwright-mcp), or a screenshot loop, lets an agent open a page and inspect it without an account. [freeCodeCamp's walkthrough](https://www.freecodecamp.org/news/how-to-make-your-coding-agent-check-its-work-in-the-browser/) shows that setup. With those, the agent decides for itself whether what it sees is right. `molar verify` returns the verdict, a link to the recording, and can export the run as a Playwright test you keep. Molar is in beta and free during the beta, with up to 25 hosted runs a day per organization. See [pricing](/pricing) and the [coding agents page](/solutions/coding-agents).

## Frequently asked questions

### Can the agent check an app running on localhost?

Yes. Run `molar verify --url http://localhost:3000`. A hosted run opens a tunnel to that port while the command runs and closes it afterwards. Over MCP, use `molar mcp:serve --cloud-access` so the tunnel can be opened from your machine.

### Does this work with Cursor and Codex as well as Claude Code?

Yes. The CLI works from any agent that can run a shell command. The MCP server works in any client that supports remote MCP over HTTP; the setup page has install steps for Cursor, Codex, Claude Code, VS Code and others.

### What does the agent get back when a check fails?

The verdict, a one-line reason, the checks that failed, the final URL, a link to the run with its recording, and an `error.hint` that says what to do next.

### Does the agent need an account?

A hosted run needs a login. The agent can sign itself up, and a person confirms with an email code. Public URLs also need `molar assert-target` once per domain, so Molar only drives sites you run.
